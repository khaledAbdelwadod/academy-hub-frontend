/** The team form's values and saving: the team first, then its picture. */

import { useEffect, useRef, useState } from "react";

import {
  createTeam,
  removeTeamImage,
  TeamError,
  updateTeam,
  uploadTeamImage,
} from "../api/teamApi";
import type { TeamDetail, TeamField } from "../api/teamApi";
import type { TeamPerson } from "../api/teamOptionsApi";
import type { TeamGender } from "../utils/gender";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

/** What Save will do to the picture. */
export type PictureChange =
  { kind: "keep" } | { kind: "new"; file: File; previewUrl: string } | { kind: "remove" };

/** Messages by the value they belong to; "form" is for one that belongs to none. */
export type TeamFormErrors = Partial<Record<TeamField | "form", string>>;

/** A preview address holds the file in memory until it is released. */
function useReleasePreview(picture: PictureChange): void {
  const previewUrl = picture.kind === "new" ? picture.previewUrl : null;
  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
}

/** The values as typed and chosen, starting from the team being edited. */
function useTeamValues(team: TeamDetail | null) {
  const [name, setName] = useState(team?.name ?? "");
  const [gender, setGender] = useState<string>(team?.gender ?? "");
  const [description, setDescription] = useState(team?.description ?? "");
  const [coach, setCoach] = useState<TeamPerson | null>(team?.coach ?? null);
  const [players, setPlayers] = useState<ReadonlyMap<number, TeamPerson>>(
    () => new Map(team?.players.map((player) => [player.id, player])),
  );
  const [picture, setPicture] = useState<PictureChange>({ kind: "keep" });
  useReleasePreview(picture);

  function choosePicture(file: File): void {
    setPicture({ kind: "new", file, previewUrl: URL.createObjectURL(file) });
  }

  function removePicture(): void {
    setPicture({ kind: "remove" });
  }

  function togglePlayer(player: TeamPerson, isChosen: boolean): void {
    setPlayers((current) => {
      const next = new Map(current);
      if (isChosen) next.set(player.id, player);
      else next.delete(player.id);
      return next;
    });
  }

  return {
    name,
    setName,
    gender,
    setGender,
    description,
    setDescription,
    coach,
    setCoach,
    players,
    togglePlayer,
    picture,
    choosePicture,
    removePicture,
  };
}

/**
 * Keep the form's values and save them.
 *
 * @param subdomain - The academy's subdomain.
 * @param team - The team being edited, or null for a new one.
 * @param onSaved - Called with the team's id once everything is saved, unless the form was left.
 * @returns The values and their setters, the errors, whether it is saving, the id of the team once it
 * exists, and `save`.
 */
export function useTeamForm(
  subdomain: string,
  team: TeamDetail | null,
  onSaved: (teamId: number) => void,
) {
  const values = useTeamValues(team);
  const [errors, setErrors] = useState<TeamFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  // A new team whose picture was refused already exists: saving again must change it, not add another.
  const [teamId, setTeamId] = useState<number | null>(team?.id ?? null);
  const isOnScreen = useRef(false);

  useEffect(() => {
    isOnScreen.current = true;
    return () => {
      isOnScreen.current = false;
    };
  }, []);

  async function savePicture(id: number): Promise<void> {
    const { picture } = values;
    if (picture.kind === "new") await uploadTeamImage(subdomain, id, picture.file);
    else if (picture.kind === "remove" && team?.image) await removeTeamImage(subdomain, id);
  }

  async function saveTeam(): Promise<number> {
    const data = {
      name: values.name.trim(),
      // The form refuses to save without one of the offered genders.
      gender: values.gender as TeamGender,
      description: values.description.trim(),
      coach_id: values.coach?.id ?? null,
      player_ids: Array.from(values.players.keys()),
    };
    const saved =
      teamId === null
        ? await createTeam(subdomain, data)
        : await updateTeam(subdomain, teamId, data);
    setTeamId(saved.id);
    return saved.id;
  }

  /** Save, and return the errors that stopped it (empty when nothing did). */
  async function save(): Promise<TeamFormErrors> {
    const missing: TeamFormErrors = {};
    if (!values.name.trim()) missing.name = "Enter the team's name.";
    if (!values.gender) missing.gender = "Choose the team's gender.";
    setErrors(missing);
    if (Object.keys(missing).length > 0) return missing;

    setIsSaving(true);
    let savedId: number | null = null;
    try {
      savedId = await saveTeam();
      await savePicture(savedId);
      if (isOnScreen.current) onSaved(savedId);
      return {};
    } catch (error) {
      const message = toErrorMessage(error, "Could not save that team.");
      logger.error("Failed to save team", { teamId: savedId ?? teamId, error: message });
      const field = error instanceof TeamError ? error.field : null;
      // Once the team itself is saved, only the picture can have failed.
      const failed: TeamFormErrors =
        savedId === null
          ? { [field ?? "form"]: message }
          : { image: `${message} The rest of the team was saved.` };
      setErrors(failed);
      setIsSaving(false);
      return failed;
    }
  }

  /** A message about the last picture says nothing about the next one. */
  function forgetPictureError(): void {
    setErrors((current) => ({ ...current, image: undefined }));
  }

  function choosePicture(file: File): void {
    forgetPictureError();
    values.choosePicture(file);
  }

  function removePicture(): void {
    forgetPictureError();
    values.removePicture();
  }

  return { ...values, choosePicture, removePicture, errors, isSaving, teamId, save };
}

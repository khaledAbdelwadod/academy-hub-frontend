/** The event form's own fields: title, description, day and times, and the place. */

import type { ChangeEvent, ReactElement } from "react";

import type { EventForm, EventValues } from "../../hooks/useEventForm";
import { DARK_INPUT_CLASS, DARK_LABEL_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { FormField } from "../ui/FormField";

export function EventFields({ form }: { form: EventForm }): ReactElement {
  const { values } = form;
  const bind = (name: keyof EventValues) => ({
    theme: "glass" as const,
    value: values[name],
    onChange: (event: ChangeEvent<HTMLInputElement>): void => form.setValue(name, event.target.value),
  });

  return (
    <div className={`flex flex-col gap-4 ${GLASS_CARD_CLASS}`}>
      <FormField
        id="event-title"
        label="Title"
        dir="auto"
        placeholder="e.g. Saturday training"
        maxLength={200}
        required
        {...bind("title")}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="event-description" className={`text-xs font-bold uppercase tracking-wider ${DARK_LABEL_CLASS}`}>
          Description{" "}
          <span className={`ms-1 font-medium normal-case tracking-normal ${DARK_MUTED_TEXT_CLASS}`}>(optional)</span>
        </label>
        <textarea
          id="event-description"
          dir="auto"
          rows={3}
          value={values.description}
          onChange={(event) => form.setValue("description", event.target.value)}
          className={`user-text w-full rounded-xl border px-3.5 py-3 text-sm ${DARK_INPUT_CLASS}`}
        />
      </div>
      <FormField id="event-day" label="Day" type="date" required {...bind("day")} />
      <div className="grid grid-cols-2 gap-3">
        <FormField id="event-start" label="Starts" type="time" required {...bind("startTime")} />
        <FormField id="event-end" label="Ends" type="time" required {...bind("endTime")} />
      </div>
      <FormField
        id="event-address"
        label="Location address"
        dir="auto"
        optional
        placeholder="e.g. 12 Nile St, Cairo"
        maxLength={500}
        {...bind("address")}
      />
      <FormField
        id="event-maps-url"
        label="Google Maps link"
        optional
        type="url"
        placeholder="https://maps.google.com/…"
        maxLength={500}
        {...bind("mapsUrl")}
      />
    </div>
  );
}

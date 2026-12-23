import { useState } from "react";
import { NameField } from "@/components/ui/fields";
import { IconButton } from "@/components/ui/icon-button";
import { Beside, Card, Group } from "@/components/ui/layout";
import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import type { SavedTrip } from "@/data/sample";
import { NoSavedTrips } from "./no-saved-trips";
import type { ScreenProps } from "./types";

type TripEditorProps = { trip: SavedTrip; onRename: (name: string) => void; onDelete: () => void };

function TripEditor({ trip, onRename, onDelete }: TripEditorProps) {
  // Holds what's being typed. Null when nothing is, so the saved name shows.
  const [draft, setDraft] = useState<string | null>(null);
  const route = `${trip.from} to ${trip.to}`;
  const finish = () => {
    if (draft === null) return;
    onRename(draft);
    setDraft(null);
  };
  return (
    <Card>
      <Beside end={<IconButton icon="delete" label={`Delete ${trip.name}`} onClick={onDelete} />}>
        <Group>
          <NameField
            label="Name"
            fullLabel={`Name for ${route}`}
            value={draft ?? trip.name}
            maxLength={40}
            onChange={setDraft}
            onDone={finish}
          />
          <Text secondary size="small">
            {route}
          </Text>
        </Group>
      </Beside>
    </Card>
  );
}

export function SavedTrips({ state, dispatch }: ScreenProps<"savedTrips">) {
  return (
    <ScreenBody>
      {state.savedTrips.length === 0 && <NoSavedTrips />}
      <Group>
        {state.savedTrips.map((trip) => (
          <TripEditor
            key={trip.id}
            trip={trip}
            onRename={(name) => dispatch({ type: "renameTrip", id: trip.id, name })}
            onDelete={() => dispatch({ type: "removeTrip", from: trip.from, to: trip.to })}
          />
        ))}
      </Group>
    </ScreenBody>
  );
}

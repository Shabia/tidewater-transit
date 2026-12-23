import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";

/** Stands in for the stage 3 screens. Remove it when they're built. */
export function NotBuiltYet() {
  return (
    <ScreenBody>
      <Text secondary>This screen hasn’t been built yet. It comes in stage 3.</Text>
    </ScreenBody>
  );
}

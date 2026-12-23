import { RowList } from "@/components/ui/row-list";
import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { networkStatus } from "@/data/network";

/** One long list on purpose, with no filter, links or suggestions. This is the only screen that shows problems. */
export const NetworkStatus = () => (
  <ScreenBody>
    <Text secondary>All lines and routes</Text>
    <RowList
      rows={networkStatus.map(({ name, mode, issue }) => ({
        key: name,
        icon: mode,
        title: name,
        detail: issue ?? "Good service",
        problem: Boolean(issue),
      }))}
    />
  </ScreenBody>
);

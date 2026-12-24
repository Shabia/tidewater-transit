import { RowList } from "@/components/ui/row-list";
import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { networkStatus, type LineStatus } from "@/data/network";

export const NetworkStatusList = ({ routes }: { routes: readonly LineStatus[] }) => (
  <ScreenBody>
    <Text secondary>All lines and routes</Text>
    <RowList
      rows={routes.map(({ name, mode, issue }) => ({
        key: name,
        icon: mode,
        title: name,
        detail: issue ?? "Good service",
        problem: Boolean(issue),
      }))}
    />
  </ScreenBody>
);

/** One long list on purpose, with no filter, links or suggestions. This is the only screen that shows problems. */
export const NetworkStatus = () => <NetworkStatusList routes={networkStatus} />;

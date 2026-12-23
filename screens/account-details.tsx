import { RowList } from "@/components/ui/row-list";
import { ScreenBody } from "@/components/ui/section";
import { Text } from "@/components/ui/text";
import { paymentCard, person } from "@/data/sample";

export const PersonalDetails = () => (
  <ScreenBody>
    <RowList
      rows={[
        { key: "name", title: "Name", detail: person.name },
        { key: "email", title: "Email", detail: person.email },
      ]}
    />
    <Text secondary size="small">
      Sample details.
    </Text>
  </ScreenBody>
);

export const PaymentCard = () => (
  <ScreenBody>
    <RowList rows={[{ key: "card", icon: "card", title: paymentCard, detail: "Sample card, used for ticket purchases" }]} />
  </ScreenBody>
);

import { PageHeader } from "@/components/layout/PageHeader";
import { OrderForm } from "@/components/orders/OrderForm";
import { Card } from "@/components/ui/Card";

export default function NewOrderPage() {
  return (
    <div>
      <PageHeader
        title="Create Order"
        description="Add a new customer order with line items"
      />
      <Card>
        <OrderForm />
      </Card>
    </div>
  );
}

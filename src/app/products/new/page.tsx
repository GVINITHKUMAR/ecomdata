import { PageHeader } from "@/components/layout/PageHeader";
import { ProductForm } from "@/components/products/ProductForm";
import { FirebaseSetupAlert } from "@/components/firebase/FirebaseSetupAlert";
import { Card } from "@/components/ui/Card";

export default function NewProductPage() {
  return (
    <div>
      <PageHeader
        title="Add Product"
        description="Create a new product in Firebase Firestore"
      />
      <FirebaseSetupAlert />
      <Card>
        <ProductForm />
      </Card>
    </div>
  );
}

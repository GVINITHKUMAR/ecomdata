"""
Ecommerce ETL Pipeline
Reads products and orders from Firebase Firestore,
cleans data, transforms columns, generates analytics,
and exports results to CSV files.
"""

import json
from datetime import datetime
from pathlib import Path

import firebase_admin
import pandas as pd
from firebase_admin import credentials, firestore

# Configuration
DISCOUNT_RATE = 0.10  # 10% discount
TAX_RATE = 0.08       # 8% tax
OUTPUT_DIR = Path(__file__).parent / "output"
SERVICE_ACCOUNT_PATH = (
    Path(__file__).parent.parent / "firebase" / "serviceAccountKey.json"
)


def init_firebase() -> firestore.Client:
    """Initialize Firebase Admin SDK and return Firestore client."""
    if not firebase_admin._apps:
        if not SERVICE_ACCOUNT_PATH.exists():
            raise FileNotFoundError(
                f"Service account key not found at: {SERVICE_ACCOUNT_PATH}\n"
                "Download it from Firebase Console > Project Settings > Service Accounts"
            )
        cred = credentials.Certificate(str(SERVICE_ACCOUNT_PATH))
        firebase_admin.initialize_app(cred)
    return firestore.client()


def fetch_collection(db: firestore.Client, collection_name: str) -> pd.DataFrame:
    """Fetch all documents from a Firestore collection into a DataFrame."""
    docs = db.collection(collection_name).stream()
    records = []
    for doc in docs:
        data = doc.to_dict()
        data["id"] = doc.id
        records.append(data)
    return pd.DataFrame(records) if records else pd.DataFrame()


def clean_dataframe(df: pd.DataFrame, numeric_cols: list[str]) -> pd.DataFrame:
    """Clean missing values and remove duplicates."""
    if df.empty:
        return df

    # Fill missing string columns
    string_cols = df.select_dtypes(include=["object"]).columns
    for col in string_cols:
        df[col] = df[col].fillna("")

    # Fill missing numeric columns with 0
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors="coerce").fillna(0)

    # Remove duplicate rows (keep first occurrence)
    df = df.drop_duplicates(subset=["id"], keep="first")

    return df


def transform_products(df: pd.DataFrame) -> pd.DataFrame:
    """Add discount_price and tax_price columns to products."""
    if df.empty:
        return df

    df["discount_price"] = df["price"] * (1 - DISCOUNT_RATE)
    df["tax_price"] = df["discount_price"] * (1 + TAX_RATE)
    df["discount_price"] = df["discount_price"].round(2)
    df["tax_price"] = df["tax_price"].round(2)

    return df


def transform_orders(df: pd.DataFrame) -> pd.DataFrame:
    """Add discount_price and tax_price columns to orders."""
    if df.empty:
        return df

    df["discount_price"] = df["totalAmount"] * (1 - DISCOUNT_RATE)
    df["tax_price"] = df["discount_price"] * (1 + TAX_RATE)
    df["discount_price"] = df["discount_price"].round(2)
    df["tax_price"] = df["tax_price"].round(2)

    return df


def generate_analytics(
    products_df: pd.DataFrame, orders_df: pd.DataFrame
) -> dict:
    """Generate summary analytics from transformed data."""
    completed = (
        orders_df[orders_df["status"] == "completed"]
        if not orders_df.empty and "status" in orders_df.columns
        else pd.DataFrame()
    )

    total_revenue = (
        float(completed["totalAmount"].sum()) if not completed.empty else 0.0
    )
    total_tax_revenue = (
        float(completed["tax_price"].sum())
        if not completed.empty and "tax_price" in completed.columns
        else 0.0
    )

    analytics = {
        "generated_at": datetime.utcnow().isoformat() + "Z",
        "total_products": len(products_df),
        "total_orders": len(orders_df),
        "completed_orders": len(completed),
        "total_revenue": round(total_revenue, 2),
        "total_tax_revenue": round(total_tax_revenue, 2),
        "average_order_value": round(
            total_revenue / len(completed), 2
        )
        if len(completed) > 0
        else 0.0,
        "categories": (
            products_df["category"].value_counts().to_dict()
            if not products_df.empty and "category" in products_df.columns
            else {}
        ),
        "discount_rate": DISCOUNT_RATE,
        "tax_rate": TAX_RATE,
    }
    return analytics


def save_to_csv(df: pd.DataFrame, filename: str) -> Path:
    """Save DataFrame to CSV in the output directory."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    filepath = OUTPUT_DIR / filename
    df.to_csv(filepath, index=False)
    print(f"  Saved: {filepath}")
    return filepath


def run_etl() -> None:
    """Main ETL pipeline execution."""
    print("=" * 50)
    print("Ecommerce ETL Pipeline")
    print("=" * 50)

    # Step 1: Connect to Firestore
    print("\n[1/6] Connecting to Firebase Firestore...")
    db = init_firebase()

    # Step 2: Extract
    print("[2/6] Extracting data from Firestore...")
    products_df = fetch_collection(db, "products")
    orders_df = fetch_collection(db, "orders")
    print(f"  Products: {len(products_df)} records")
    print(f"  Orders:   {len(orders_df)} records")

    # Step 3: Clean
    print("[3/6] Cleaning data (missing values & duplicates)...")
    products_df = clean_dataframe(products_df, ["price", "stock"])
    orders_df = clean_dataframe(orders_df, ["totalAmount"])

    # Step 4: Transform
    print("[4/6] Transforming data (discount_price, tax_price)...")
    products_df = transform_products(products_df)
    orders_df = transform_orders(orders_df)

    # Step 5: Analytics
    print("[5/6] Generating analytics...")
    analytics = generate_analytics(products_df, orders_df)
    print(json.dumps(analytics, indent=2))

    # Step 6: Load to CSV
    print("[6/6] Saving transformed data to CSV...")
    save_to_csv(products_df, "products_transformed.csv")
    save_to_csv(orders_df, "orders_transformed.csv")

    analytics_path = OUTPUT_DIR / "analytics_summary.json"
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    with open(analytics_path, "w", encoding="utf-8") as f:
        json.dump(analytics, f, indent=2)
    print(f"  Saved: {analytics_path}")

    print("\nETL pipeline completed successfully!")


if __name__ == "__main__":
    run_etl()

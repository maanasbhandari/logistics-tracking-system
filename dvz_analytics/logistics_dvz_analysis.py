import os
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

# Set clean publication style
sns.set_theme(style="whitegrid", palette="Set2")
plt.rcParams["figure.dpi"] = 150
plt.rcParams["savefig.bbox"] = "tight"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CSV_PATH = os.path.join(BASE_DIR, "logistics_shipments.csv")
OUT_DIR = os.path.join(BASE_DIR, "outputs")
os.makedirs(OUT_DIR, exist_ok=True)


def generate_dataset_if_missing():
    """Creates a realistic 60-row logistics dataset aligned with the 5-entity MySQL schema."""
    np.random.seed(42)

    seed_rows = [
        ("TRK-2026-9001", "Apex Electronics Pvt Ltd", "ENTERPRISE", "Ramesh Kumar", "ON_DUTY", "HUB-BLR-01", "Bengaluru", "Mumbai", "2026-11-20", "2026-11-23", "DELIVERED", 45.5, 78, 6, False),
        ("TRK-2026-9002", "Karnataka Pharma Dist.", "CORPORATE", "Suresh Gowda", "AVAILABLE", "HUB-BLR-01", "Bengaluru", "Delhi", "2026-11-24", "2026-11-28", "IN_TRANSIT", 12.8, 64, 3, False),
        ("TRK-2026-9003", "Rohan Sharma", "RETAIL", "Vikram Singh", "AVAILABLE", "HUB-BOM-01", "Mumbai", "Mumbai", "2026-11-25", "2026-11-27", "OUT_FOR_DELIVERY", 3.2, 22, 3, False),
        ("TRK-2026-9004", "Global Garments Export", "ENTERPRISE", "Manoj Patil", "ON_DUTY", "HUB-DEL-01", "Delhi", "Delhi", "2026-11-18", "2026-11-22", "DELAYED", 180.0, 145, 4, True),
        ("TRK-2026-9005", "Ananya Deshmukh", "RETAIL", "Unassigned", "AVAILABLE", "HUB-BLR-01", "Bengaluru", "Bengaluru", "2026-11-26", "2026-11-29", "CREATED", 1.5, 4, 1, False),
    ]

    customers = [
        ("Apex Electronics Pvt Ltd", "ENTERPRISE"),
        ("Karnataka Pharma Dist.", "CORPORATE"),
        ("Rohan Sharma", "RETAIL"),
        ("Global Garments Export", "ENTERPRISE"),
        ("Ananya Deshmukh", "RETAIL"),
        ("Deccan Auto Components", "ENTERPRISE"),
        ("MedPlus Supply Chain", "CORPORATE"),
        ("Priya Nair", "RETAIL"),
        ("TechSpark Logistics", "CORPORATE"),
        ("Bharat Agro Exports", "ENTERPRISE"),
    ]
    drivers = [
        ("Ramesh Kumar", "ON_DUTY"),
        ("Suresh Gowda", "AVAILABLE"),
        ("Vikram Singh", "AVAILABLE"),
        ("Abdul Malik", "OFF_DUTY"),
        ("Manoj Patil", "ON_DUTY"),
    ]
    hubs = [
        ("HUB-BLR-01", "Bengaluru"),
        ("HUB-BOM-01", "Mumbai"),
        ("HUB-DEL-01", "Delhi"),
        ("HUB-HYD-01", "Hyderabad"),
        ("HUB-MAA-01", "Chennai"),
    ]
    dest_cities = ["Mumbai", "Delhi", "Bengaluru", "Hyderabad", "Chennai", "Pune"]
    statuses = ["DELIVERED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELAYED", "CREATED"]
    status_probs = [0.38, 0.25, 0.14, 0.13, 0.10]

    rows = list(seed_rows)
    base_date = pd.Timestamp("2026-11-01")

    for i in range(6, 61):
        trk = f"TRK-2026-{9000 + i}"
        cust_name, cust_type = customers[np.random.randint(0, len(customers))]
        drv_name, drv_status = drivers[np.random.randint(0, len(drivers))]
        hub_code, origin_city = hubs[np.random.randint(0, len(hubs))]
        dest_city = dest_cities[np.random.randint(0, len(dest_cities))]
        status = np.random.choice(statuses, p=status_probs)

        created_offset = int(np.random.randint(0, 26))
        created_dt = base_date + pd.Timedelta(days=created_offset)
        expected_dt = created_dt + pd.Timedelta(days=int(np.random.randint(2, 6)))

        if cust_type == "ENTERPRISE":
            weight = round(float(np.random.gamma(shape=3.5, scale=28.0) + 15), 2)
        elif cust_type == "CORPORATE":
            weight = round(float(np.random.gamma(shape=2.5, scale=14.0) + 5), 2)
        else:
            weight = round(float(np.random.gamma(shape=1.6, scale=4.5) + 0.5), 2)

        if status == "DELAYED":
            transit_hours = int(np.random.randint(90, 165))
            is_overdue = True
            events = int(np.random.randint(3, 6))
        elif status == "DELIVERED":
            transit_hours = int(np.random.randint(24, 96))
            is_overdue = False
            events = 6
        elif status == "IN_TRANSIT":
            transit_hours = int(np.random.randint(20, 80))
            is_overdue = bool(np.random.random() < 0.15)
            events = 3
        elif status == "OUT_FOR_DELIVERY":
            transit_hours = int(np.random.randint(18, 60))
            is_overdue = False
            events = 5
        else:
            transit_hours = int(np.random.randint(1, 12))
            is_overdue = False
            events = 1

        rows.append((
            trk, cust_name, cust_type, drv_name, drv_status,
            hub_code, origin_city, dest_city,
            created_dt.strftime("%Y-%m-%d"),
            expected_dt.strftime("%Y-%m-%d"),
            status, weight, transit_hours, events, is_overdue
        ))

    cols = [
        "tracking_number", "customer_name", "customer_type", "driver_name",
        "driver_status", "origin_hub", "origin_city", "destination_city",
        "created_date", "expected_delivery_date", "shipment_status",
        "weight_kg", "transit_hours", "event_count", "is_overdue"
    ]
    df = pd.DataFrame(rows, columns=cols)
    df.to_csv(CSV_PATH, index=False)
    return df


def run_dvz_visualizations():
    if os.path.exists(CSV_PATH):
        df = pd.read_csv(CSV_PATH)
    else:
        df = generate_dataset_if_missing()

    df["created_date"] = pd.to_datetime(df["created_date"])
    df["expected_delivery_date"] = pd.to_datetime(df["expected_delivery_date"])

    print(f"Loaded {len(df)} shipments into Pandas DataFrame.")
    print(df.describe().round(2))

    # 1. PIE CHART: Shipment Status Distribution
    status_counts = df["shipment_status"].value_counts()
    fig, ax = plt.subplots(figsize=(7, 5.5))
    colors = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444", "#64748b"]
    explode = [0.06 if s == "DELAYED" else 0.02 for s in status_counts.index]
    ax.pie(
        status_counts.values,
        labels=status_counts.index,
        autopct="%1.1f%%",
        startangle=140,
        colors=colors[:len(status_counts)],
        explode=explode,
        wedgeprops={"edgecolor": "white", "linewidth": 1.5}
    )
    ax.set_title("1. Shipment Lifecycle Status Share (Pie Chart)", fontsize=13, fontweight="bold")
    plt.savefig(os.path.join(OUT_DIR, "01_shipment_status_pie.png"))
    plt.close()

    # 2. BAR CHART: Shipments Dispatched by Origin Hub
    hub_summary = df.groupby("origin_hub").agg(
        total_shipments=("tracking_number", "count"),
        total_weight=("weight_kg", "sum")
    ).sort_values("total_shipments", ascending=False)

    fig, ax = plt.subplots(figsize=(8, 5))
    bars = sns.barplot(x=hub_summary.index, y=hub_summary["total_shipments"], palette="viridis", ax=ax)
    for p in bars.patches:
        ax.annotate(f"{int(p.get_height())}", (p.get_x() + p.get_width() / 2., p.get_height()),
                    ha="center", va="bottom", fontsize=10, fontweight="bold")
    ax.set_title("2. Total Consignments Dispatched per Origin Hub (Bar Chart)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Origin Hub Code")
    ax.set_ylabel("Number of Shipments")
    plt.savefig(os.path.join(OUT_DIR, "02_hub_shipments_bar.png"))
    plt.close()

    # 3. LINE CHART: Daily Shipment Dispatch Volume & Avg Weight Trend
    daily = df.groupby("created_date").agg(
        shipment_count=("tracking_number", "count"),
        avg_weight=("weight_kg", "mean")
    ).sort_index()

    fig, ax1 = plt.subplots(figsize=(9, 5))
    ax1.plot(daily.index, daily["shipment_count"], marker="o", color="#0f4c81", linewidth=2.2, label="Daily Shipments")
    ax1.set_xlabel("Dispatch Date")
    ax1.set_ylabel("Shipments Created", color="#0f4c81", fontweight="bold")
    ax1.tick_params(axis="x", rotation=30)

    ax2 = ax1.twinx()
    ax2.plot(daily.index, daily["avg_weight"], marker="s", linestyle="--", color="#f97316", linewidth=1.8, label="Avg Weight (kg)")
    ax2.set_ylabel("Average Weight (kg)", color="#f97316", fontweight="bold")

    ax1.set_title("3. Daily Dispatch Volume & Average Cargo Weight Trend (Line Chart)", fontsize=13, fontweight="bold")
    fig.legend(loc="upper left", bbox_to_anchor=(0.12, 0.88))
    plt.savefig(os.path.join(OUT_DIR, "03_daily_dispatch_trend_line.png"))
    plt.close()

    # 4. HISTOGRAM: Cargo Weight Frequency Distribution with KDE
    fig, ax = plt.subplots(figsize=(8, 5))
    sns.histplot(df["weight_kg"], bins=15, kde=True, color="#2563eb", edgecolor="white", ax=ax)
    ax.axvline(df["weight_kg"].mean(), color="#dc2626", linestyle="--", linewidth=1.8, label=f"Mean: {df['weight_kg'].mean():.1f} kg")
    ax.axvline(df["weight_kg"].median(), color="#16a34a", linestyle="-.", linewidth=1.8, label=f"Median: {df['weight_kg'].median():.1f} kg")
    ax.set_title("4. Cargo Weight Distribution Across Consignments (Histogram + KDE)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Cargo Weight (kg)")
    ax.set_ylabel("Frequency")
    ax.legend()
    plt.savefig(os.path.join(OUT_DIR, "04_cargo_weight_histogram.png"))
    plt.close()

    # 5. VIOLIN PLOT: Weight Distribution by Customer Type
    fig, ax = plt.subplots(figsize=(8, 5))
    sns.violinplot(data=df, x="customer_type", y="weight_kg", inner="box", palette="pastel", ax=ax)
    ax.set_title("5. Cargo Weight Density by Customer Type (Violin Plot)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Customer Segment")
    ax.set_ylabel("Cargo Weight (kg)")
    plt.savefig(os.path.join(OUT_DIR, "05_weight_by_customer_type_violin.png"))
    plt.close()

    # 6. BOX PLOT: Transit Duration (Hours) by Shipment Status
    fig, ax = plt.subplots(figsize=(8.5, 5))
    order = ["CREATED", "OUT_FOR_DELIVERY", "IN_TRANSIT", "DELIVERED", "DELAYED"]
    sns.boxplot(data=df, x="shipment_status", y="transit_hours", order=order, palette="coolwarm", ax=ax)
    ax.set_title("6. Transit Duration Spread & Outliers by Status (Box Plot)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Shipment Status")
    ax.set_ylabel("Transit Duration (Hours)")
    plt.savefig(os.path.join(OUT_DIR, "06_transit_hours_by_status_box.png"))
    plt.close()

    # 7. STACKED BAR CHART: Destination City vs Shipment Status
    city_status = pd.crosstab(df["destination_city"], df["shipment_status"])
    fig, ax = plt.subplots(figsize=(9, 5))
    city_status.plot(kind="bar", stacked=True, colormap="tab10", ax=ax, edgecolor="white")
    ax.set_title("7. Destination City Consignment Load by Status (Stacked Bar Chart)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Destination City")
    ax.set_ylabel("Number of Shipments")
    ax.tick_params(axis="x", rotation=20)
    ax.legend(title="Status", bbox_to_anchor=(1.02, 1), loc="upper left")
    plt.savefig(os.path.join(OUT_DIR, "07_destination_city_status_stacked_bar.png"))
    plt.close()

    # 8. SCATTER PLOT: Cargo Weight vs Transit Hours (Overdue Highlighted)
    fig, ax = plt.subplots(figsize=(8, 5))
    sns.scatterplot(
        data=df, x="weight_kg", y="transit_hours",
        hue="is_overdue", style="customer_type",
        palette={False: "#0284c7", True: "#dc2626"},
        s=90, alpha=0.85, ax=ax
    )
    ax.set_title("8. Cargo Weight vs. Transit Duration by Overdue Risk (Scatter Plot)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Cargo Weight (kg)")
    ax.set_ylabel("Transit Duration (Hours)")
    ax.legend(title="Overdue / Segment", bbox_to_anchor=(1.02, 1), loc="upper left")
    plt.savefig(os.path.join(OUT_DIR, "08_weight_vs_transit_scatter.png"))
    plt.close()

    print(f"Successfully generated 8 DVZ graphs in: {OUT_DIR}")


if __name__ == "__main__":
    generate_dataset_if_missing()
    run_dvz_visualizations()

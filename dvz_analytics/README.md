# DVZ Analytics — Data Visualization Using Pandas (`logistics_shipments.csv`)

This module fulfills the **Data Visualization (DVZ)** coursework requirement by analyzing the **Logistics Shipment and Delivery Tracking System** dataset using **Python, Pandas, Matplotlib, and Seaborn**.

## Dataset (`logistics_shipments.csv`)
Contains **60 logistics consignments** aligned with the 5-entity MySQL schema (`customer`, `driver`, `hub`, `shipment`, `tracking_event`), starting with the 5 core seed records (`TRK-2026-9001` through `TRK-2026-9005`) and 55 additional Indian corridor dispatches.

---

## 8 Core Visualizations & Explanations

| # | Graph Type | File | Pandas Operation Used | Analytical Insight |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Pie Chart** | `outputs/01_shipment_status_pie.png` | `df['shipment_status'].value_counts()` | Displays the percentage share of each lifecycle stage (`DELIVERED`, `IN_TRANSIT`, `OUT_FOR_DELIVERY`, `DELAYED`, `CREATED`) with the delayed slice exploded for visibility. |
| **2** | **Bar Chart** | `outputs/02_hub_shipments_bar.png` | `df.groupby('origin_hub').agg(...)` | Compares total consignment volume handled by each regional sorting hub (`HUB-BLR-01`, `HUB-BOM-01`, etc.) to identify capacity bottlenecks. |
| **3** | **Line Chart** | `outputs/03_daily_dispatch_trend_line.png` | `df.groupby('created_date').agg(...)` | Tracks daily shipment dispatch volume alongside daily average cargo weight (kg) on a dual-axis time series. |
| **4** | **Histogram (+ KDE)** | `outputs/04_cargo_weight_histogram.png` | `df['weight_kg']` with `mean()` & `median()` | Shows the frequency distribution of shipment weights, highlighting right-skewness caused by heavy enterprise cargo vs. light retail parcels. |
| **5** | **Violin Plot** | `outputs/05_weight_by_customer_type_violin.png` | `df[['customer_type', 'weight_kg']]` | Combines a box plot with kernel density estimation (KDE) to compare weight spread across `ENTERPRISE`, `CORPORATE`, and `RETAIL` segments. |
| **6** | **Box Plot** | `outputs/06_transit_hours_by_status_box.png` | `df[['shipment_status', 'transit_hours']]` | Reveals median transit duration, interquartile range (IQR), and extreme delay outliers across statuses. |
| **7** | **Stacked Bar Chart** | `outputs/07_destination_city_status_stacked_bar.png` | `pd.crosstab(df['destination_city'], df['shipment_status'])` | Breaks down delivery status counts per destination city, pinpointing regions with higher delayed/in-transit backlogs. |
| **8** | **Scatter Plot** | `outputs/08_weight_vs_transit_scatter.png` | Multi-variable DataFrame filtering (`is_overdue`, `customer_type`) | Plots cargo weight (kg) against transit hours, visually separating on-time shipments from overdue consignments. |

---

## How to Run Locally

```bash
pip install pandas matplotlib seaborn numpy
python dvz_analytics/logistics_dvz_analysis.py
```
All 8 PNG visualizations will be saved inside `dvz_analytics/outputs/`.

import sqlite3
import csv
import sys
import os

def export_to_csv():
    db_path = os.path.join(os.path.dirname(__file__), "sql_app.db")
    csv_path = os.path.join(os.path.dirname(__file__), "leads_export.csv")
    
    if not os.path.exists(db_path):
        print(f"Database not found at {db_path}")
        return

    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    
    try:
        c.execute("SELECT session_id, name, email, company, lead_type, salary, location, status FROM leads")
        rows = c.fetchall()
        
        # Get column names
        column_names = [description[0] for description in c.description]
        
        with open(csv_path, 'w', newline='', encoding='utf-8') as f:
            writer = csv.writer(f)
            writer.writerow(column_names)
            writer.writerows(rows)
            
        print(f"Successfully exported {len(rows)} leads to {csv_path}")
    except Exception as e:
        print(f"Error exporting: {e}")
    finally:
        conn.close()

if __name__ == "__main__":
    export_to_csv()

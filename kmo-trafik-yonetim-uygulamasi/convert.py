import pandas as pd
df = pd.read_excel('TRF.PR02.FR02_Trafik Devriye Olay_Kaza Tespit ve Müdahale Tutanağı_Rev01.xlsx', header=None)
df.to_csv('excel_dump_utf8.csv', index=False, encoding='utf-8')

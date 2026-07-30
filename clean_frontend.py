import os

def clean_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    new_lines = [line for line in lines if "Greenland Dashboard" not in line]
    
    if len(new_lines) < len(lines):
        with open(filepath, 'w', encoding='utf-8') as f:
            f.writelines(new_lines)
        print(f"Cleaned {filepath}")

for root, dirs, files in os.walk('c:\\Users\\asus\\OneDrive\Desktop\\heart_model\\frontend'):
    for file in files:
        if file.endswith(('.js', '.jsx', '.css', '.html', '.ts', '.tsx')):
            clean_file(os.path.join(root, file))

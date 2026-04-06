import * as XLSX from 'xlsx'

export function useIntel() {
  // 1. 给 file 加上 File 类型
  const parseExcel = (file: File) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e: ProgressEvent<FileReader>) => {
        try {
          // 2. 使用可选链 ?. 确保 e.target 存在
          const result = e.target?.result;
          if (!result) return reject('读取失败');
          
          const data = new Uint8Array(result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const json = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
          resolve(json);
        } catch (err) {
          reject(err);
        }
      };
      reader.readAsArrayBuffer(file);
    });
  };

  return { parseExcel };
}
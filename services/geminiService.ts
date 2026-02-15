
import { GoogleGenAI, Type } from "@google/genai";
import { Employee, Transaction } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseSmartCommand = async (text: string, employees: Employee[]) => {
  const employeeNames = employees.map(e => e.name).join(", ");
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `
      Sen bir inşaat asistanısın. Şu komutu analiz et: "${text}"
      Personel listesi: ${employeeNames}
      
      Eğer bir para işlemiyse actionType: TRANSACTION, eğer bir ihtiyaç ise actionType: NEED döndür.
      JSON formatı:
      {
        "found": true,
        "actionType": "TRANSACTION" | "NEED",
        "data": {
          "employeeName": "eşleşen isim",
          "type": "WAGE" | "ADVANCE" | "EXPENSE",
          "amount": sayı,
          "location": "yer",
          "note": "not",
          "category": "Yakıt" | "Yemek" | "Malzeme" | "Diğer"
        }
      }
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          found: { type: Type.BOOLEAN },
          actionType: { type: Type.STRING },
          data: {
            type: Type.OBJECT,
            properties: {
              employeeName: { type: Type.STRING },
              type: { type: Type.STRING },
              amount: { type: Type.NUMBER },
              location: { type: Type.STRING },
              note: { type: Type.STRING },
              category: { type: Type.STRING }
            }
          }
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { found: false };
  }
};

export const getFinancialAdvice = async (employees: Employee[], transactions: Transaction[]) => {
  const summary = {
    totalWages: transactions.filter(t => t.type === 'WAGE').reduce((s, t) => s + t.amount, 0),
    totalAdvances: transactions.filter(t => t.type === 'ADVANCE').reduce((s, t) => s + t.amount, 0),
    expenses: transactions.filter(t => t.type === 'EXPENSE').length
  };

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Şu verilere dayanarak inşaat firması sahibine kısa bir özet ve tavsiye ver: ${JSON.stringify(summary)}`,
  });

  return response.text;
};

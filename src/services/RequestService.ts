import { Utils } from '../utils/GenerateHeaders';

const parseCode = async (
  sourceCode: string,
  sourceLanguage: string,
  targetLanguage: string
): Promise<any> => {
  const endPoint = 'http://localhost:8080';
  const pathConvert = '/V1/convert/code';
  const url = `${endPoint}${pathConvert}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: Utils.buildStandardHeaders(),
      body: JSON.stringify({
        Code: sourceCode,
        Language: sourceLanguage,
        TargetLanguage: targetLanguage,
      }),
    });

    const rawText = await response.text();
    const dataResponse = rawText ? JSON.parse(rawText) : null;

    if (response.ok) {
      console.log('Código transpilado:', dataResponse);
      return dataResponse;
    } else {
      console.warn('Error HTTP en servicio de conversión:', response.status, dataResponse);
      return {
        message: dataResponse?.message || `Error en servicio con status ${response.status}`,
        body: dataResponse,
      };
    }
  } catch (err) {
    console.error('Error de red o CORS en parseCode:', err);
    throw err;
  }
};

const validateCode = async (sourceCode: string): Promise<any> => {
  const endPoint = 'http://localhost:8080';
  const pathConvert = '/V1/check/code';
  const url = `${endPoint}${pathConvert}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: Utils.buildStandardHeaders(),
      body: JSON.stringify({
        Code: sourceCode,
      }),
    });

    const rawText = await response.text();
    const dataResponse = rawText ? JSON.parse(rawText) : null;

    if (response.ok) {
      console.log('Respuesta OK:', dataResponse);
      return dataResponse;
    } else {
      console.warn('Error HTTP en servicio:', response.status, dataResponse);
      return {
        message: `Error en servicio con status ${response.status}`,
        body: dataResponse,
      };
    }
  } catch (err) {
    console.error('Error de red o CORS:', err);
    throw err;
  }
};
      
export const requestService = {
    parseCode,
    validateCode,
};
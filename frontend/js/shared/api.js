const API_URL = 'http://127.0.0.1:1337/api';

export async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('No se pudo conectar con la API. Compruebe que los servicios esten iniciados.');
    }
    throw error;
  }

  let data = null;
  if (response.status !== 204) {
    try {
      data = await response.json();
    } catch (error) {
      if (error instanceof SyntaxError) throw new Error('La API devolvio una respuesta no valida.');
      throw error;
    }
  }
  if (!response.ok) {
    throw new Error(data && data.error ? data.error : 'La solicitud no pudo completarse.');
  }
  return data;
}

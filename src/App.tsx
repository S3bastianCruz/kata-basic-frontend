import { useState } from 'react';
import type { TranspileResponse } from "./interfaces/TranspileResponse";
import type { ValidateResponse } from "./interfaces/ValidateResponse";
import { requestService } from './services/RequestService';

type SourceLanguage = 'DELPHI' | 'COBOL';
type TargetLanguage = 'PYTHON' | 'GO' | 'SPRING_BOOT' | 'NODEJS';


const TARGET_OPTIONS: { label: string; value: TargetLanguage }[] = [
  { label: 'Python', value: 'PYTHON' },
  { label: 'Go', value: 'GO' },
  { label: 'Java (Spring Boot)', value: 'SPRING_BOOT' },
  { label: 'Node.js', value: 'NODEJS' },
];

const SAMPLE_DELPHI = `program ValidarCliente;
var
  edad: Integer;
  mensaje: String;
begin
  edad := 25;
  if edad >= 18 then
  begin
    mensaje := 'Cliente valido';
  end
  else
  begin
    mensaje := 'Cliente rechazado';
  end;
end.`;

export function App() {
  const [sourceCode, setSourceCode] = useState<string>(SAMPLE_DELPHI);
  const [sourceLanguage, setSourceLanguage] = useState<SourceLanguage>('DELPHI');
  const [targetLanguage, setTargetLanguage] = useState<TargetLanguage>('PYTHON');
  
  const [transpiledCode, setTranspiledCode] = useState<string>('');
  const [isOutputEnabled, setIsOutputEnabled] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleTranspile = async () => {
    if (!sourceCode.trim()) {
      setErrorMessage('Por favor ingresa código fuente antes de transpilar.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setIsOutputEnabled(false);
    setTranspiledCode('');

    try {

      const checkResponse: ValidateResponse = await requestService.validateCode(sourceCode);

      if (!checkResponse) {
        throw new Error(`Error HTTP ${checkResponse}`);
      }

      setSourceLanguage(checkResponse.Language as SourceLanguage || 'DELPHI');

      const parseResponse : TranspileResponse  = await requestService.parseCode(sourceCode, sourceLanguage, targetLanguage);

      /*if (!parseResponse.ok) {
        throw new Error(parseResponse.message || `Error HTTP ${parseResponse.status}`);
      }*/

      setTranspiledCode(parseResponse.ParseResult || '');
      setIsOutputEnabled(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Error al conectar con el motor de migración.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container">
        <div className="text-center mb-4">
          <h2 className="fw-bold text-primary">Motor de Migración de Código</h2>
          <p className="text-muted">
            Transpila código legado (Delphi / COBOL) hacia arquitecturas modernas
          </p>
        </div>

        <div className="card shadow-sm mb-4">
          <div className="card-body d-flex flex-wrap justify-content-between align-items-center gap-3">
            <div className="d-flex flex-wrap align-items-center gap-3">
              <span className="fw-semibold">Lenguaje Destino:</span>
              {TARGET_OPTIONS.map((option) => (
                <div className="form-check form-check-inline m-0" key={option.value}>
                  <input
                    className="form-check-input"
                    type="radio"
                    name="targetLanguage"
                    id={`radio-${option.value}`}
                    value={option.value}
                    checked={targetLanguage === option.value}
                    onChange={() => setTargetLanguage(option.value)}
                  />
                  <label
                    className="form-check-label"
                    htmlFor={`radio-${option.value}`}
                  >
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {errorMessage && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <strong>Error:</strong> {errorMessage}
            <button
              type="button"
              className="btn-close"
              onClick={() => setErrorMessage(null)}
              aria-label="Cerrar"
            ></button>
          </div>
        )}

        <div className="row g-4">
          <div className="col-md-6">
            <div className="card shadow-sm h-100">
              <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                <span>Código Fuente ({sourceLanguage})</span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-light"
                  onClick={() => setSourceCode('')}
                >
                  Limpiar
                </button>
              </div>
              <div className="card-body p-0">
                <textarea
                  className="form-control border-0 rounded-0 font-monospace"
                  rows={15}
                  placeholder="Escribe o pega aquí tu código Delphi o COBOL..."
                  value={sourceCode}
                  onChange={(e) => setSourceCode(e.target.value)}
                  style={{ resize: 'none' }}
                />
              </div>
            </div>
          </div>

          <div className="col-md-6">
            <div className="card shadow-sm h-100">
              <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
                <span>
                  Resultado Transpilado ({targetLanguage})
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  disabled={!isOutputEnabled}
                  onClick={() => navigator.clipboard.writeText(transpiledCode)}
                >
                  Copiar código
                </button>
              </div>
              <div className="card-body p-0">
                <textarea
                  className="form-control border-0 rounded-0 font-monospace"
                  rows={15}
                  disabled={!isOutputEnabled}
                  placeholder={
                    isOutputEnabled
                      ? ''
                      : 'El resultado aparecerá aquí una vez que ejecutes la migración...'
                  }
                  value={transpiledCode}
                  onChange={(e) => setTranspiledCode(e.target.value)}
                  style={{
                    resize: 'none',
                    backgroundColor: isOutputEnabled ? '#ffffff' : '#e9ecef',
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="d-grid gap-2 col-md-4 mx-auto mt-4">
          <button
            type="button"
            className="btn btn-primary btn-lg shadow-sm"
            onClick={handleTranspile}
            disabled={loading}
          >
            {loading ? (
              <>
                <span
                  className="spinner-border spinner-border-sm me-2"
                  role="status"
                  aria-hidden="true"
                ></span>
                Transpilando código...
              </>
            ) : (
              'Transpilar Código'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
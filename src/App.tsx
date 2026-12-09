import { useState } from 'react';
import type { TranspileResponse, ReportResponse } from "./interfaces/TranspileResponse";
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

  const [reportData, setReportData] = useState<ReportResponse | null>(null);
  const [showReport, setShowReport] = useState<boolean>(false);
  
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
    setReportData(null);
    setShowReport(false);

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

      if (parseResponse.Report) {
        setReportData(parseResponse.Report);
      }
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
                  <label className="form-check-label" htmlFor={`radio-${option.value}`}>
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
                <span>Resultado Transpilado ({targetLanguage})</span>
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

        <div className="d-flex justify-content-center gap-3 mt-4">
          <button
            type="button"
            className="btn btn-primary btn-lg shadow-sm px-4"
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
                Procesando...
              </>
            ) : (
              'Transpilar Código'
            )}
          </button>

          <button
            type="button"
            className="btn btn-outline-dark btn-lg shadow-sm px-4"
            disabled={!reportData}
            onClick={() => setShowReport((prev) => !prev)}
          >
            {showReport ? 'Ocultar Reporte' : 'Generar Reporte'}
          </button>
        </div>

        {showReport && reportData && (
          <div className="card shadow-sm mt-4 border-primary">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Reporte de Análisis Léxico y Sintáctico</h5>
              <span className="badge bg-light text-primary fs-6">
                Total Bloques AST: {reportData.TotalBlocks}
              </span>
            </div>

            <div className="card-body">

              <div className="row g-3 mb-4">
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded border h-100">
                    <div className="fw-semibold text-secondary mb-1">Variables y Asignaciones</div>
                    <div>{reportData.Variables}</div>
                    <div>{reportData.Assignments}</div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded border h-100">
                    <div className="fw-semibold text-secondary mb-1">Estructuras de Control</div>
                    <div>{reportData.Conditionals}</div>
                    <div>{reportData.Loops}</div>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="p-3 bg-light rounded border h-100">
                    <div className="fw-semibold text-secondary mb-1">Salidas y Comentarios</div>
                    <div>{reportData.Logs}</div>
                    <div>{reportData.Comments}</div>
                  </div>
                </div>
              </div>

              {reportData.BlockCounts && Object.keys(reportData.BlockCounts).length > 0 && (
                <div className="mb-4">
                  <h6 className="fw-bold text-dark">Desglose de Bloques Detectados:</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {Object.entries(reportData.BlockCounts).map(([blockName, count]) => (
                      <span
                        key={blockName}
                        className="badge bg-secondary fs-6 fw-normal px-3 py-2"
                      >
                        {blockName}: <strong>{String(count)}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-4">
                <h6 className="fw-bold text-success">
                  Reglas Gramaticales Aplicadas ({reportData.AppliedRules?.length ?? 0}):
                </h6>
                {reportData.AppliedRules && reportData.AppliedRules.length > 0 ? (
                  <ul className="list-group">
                    {reportData.AppliedRules.map((rule, index) => (
                      <li
                        key={index}
                        className="list-group-item list-group-item-action py-2 font-monospace small"
                      >
                        {rule}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted small mb-0">No se registraron reglas aplicadas.</p>
                )}
              </div>

              <div>
                <h6 className="fw-bold text-danger">
                  Errores de Sintaxis ({reportData.Errors?.length ?? 0}):
                </h6>
                {reportData.Errors && reportData.Errors.length > 0 ? (
                  <ul className="list-group">
                    {reportData.Errors.map((err, index) => (
                      <li
                        key={index}
                        className="list-group-item list-group-item-danger py-2 font-monospace small"
                      >
                        {err}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="alert alert-success py-2 mb-0 small">
                    Sin errores de sintaxis detectados durante el parseo.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
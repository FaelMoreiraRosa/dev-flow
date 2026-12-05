import type { ResumoProjeto } from '../../src/tarefas/resumo';
import { traduzir, type Idioma } from '../../src/i18n';

// Barra de progresso do projeto: tarefas concluídas / total. Componente simples, sem estado.
export default function BarraProgresso({ resumo, idioma }: { resumo: ResumoProjeto; idioma: Idioma }) {
  const t = (texto: string) => traduzir(texto, idioma);
  if (resumo.total === 0) {
    return <p className="text-xs text-muted">{t('Sem tarefas ainda')}</p>;
  }

  const porcentagem = Math.round((resumo.concluidas / resumo.total) * 100);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="font-medium text-secondary">
          {resumo.concluidas} {t('de')} {resumo.total} {t(resumo.total === 1 ? 'tarefa concluída' : 'tarefas concluídas')}
        </span>
        <span className="font-semibold text-primary">{porcentagem}%</span>
      </div>
      <div
        aria-label={t('Progresso do projeto')}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={porcentagem}
        className="mt-2 h-2 overflow-hidden rounded-full bg-progress-track"
        role="progressbar"
      >
        <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${porcentagem}%` }} />
      </div>
      {resumo.vencidas > 0 && (
        <p className="mt-2 text-xs font-semibold text-danger">
          {resumo.vencidas} {t(resumo.vencidas === 1 ? 'tarefa vencida' : 'tarefas vencidas')}
        </p>
      )}
    </div>
  );
}

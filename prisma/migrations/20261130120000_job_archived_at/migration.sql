-- Vaga encerrada pode ser tirada da lista padrão sem apagar candidaturas e avaliações.
-- Aditiva: coluna nova, nula, sem tabela nova (o RLS de "Job" continua como está).
ALTER TABLE "Job" ADD COLUMN "archivedAt" TIMESTAMP(3);

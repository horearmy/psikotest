-- CreateTable
CREATE TABLE "ReferenceDocument" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "filePath" TEXT NOT NULL,
    "hash" TEXT,
    "version" TEXT NOT NULL,
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReferenceDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferenceConstruct" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sequence" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ReferenceConstruct_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferenceDomain" (
    "id" TEXT NOT NULL,
    "constructId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "metadata" JSONB,
    "sequence" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ReferenceDomain_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferenceInstrument" (
    "id" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "constructCodes" TEXT[],
    "manualRef" TEXT,
    "normRef" TEXT,
    "version" TEXT NOT NULL DEFAULT '1.0',
    "description" TEXT,

    CONSTRAINT "ReferenceInstrument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferenceSubtest" (
    "id" TEXT NOT NULL,
    "instrumentId" TEXT NOT NULL,
    "domainId" TEXT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "scoringMethod" TEXT,
    "dimensionCode" TEXT,

    CONSTRAINT "ReferenceSubtest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterpretationTemplate" (
    "id" TEXT NOT NULL,
    "domainId" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "template" TEXT NOT NULL,
    "version" TEXT NOT NULL DEFAULT '1.0',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InterpretationTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ObservationDomain" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sequence" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "ObservationDomain_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecommendationRule" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "conditions" JSONB NOT NULL,
    "result" JSONB NOT NULL,
    "version" TEXT NOT NULL DEFAULT '1.0',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RecommendationRule_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ReferenceDocument_code_key" ON "ReferenceDocument"("code");

-- CreateIndex
CREATE INDEX "ReferenceDocument_version_idx" ON "ReferenceDocument"("version");

-- CreateIndex
CREATE INDEX "ReferenceConstruct_documentId_idx" ON "ReferenceConstruct"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenceConstruct_documentId_code_key" ON "ReferenceConstruct"("documentId", "code");

-- CreateIndex
CREATE INDEX "ReferenceDomain_constructId_idx" ON "ReferenceDomain"("constructId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenceDomain_constructId_code_key" ON "ReferenceDomain"("constructId", "code");

-- CreateIndex
CREATE INDEX "ReferenceInstrument_documentId_idx" ON "ReferenceInstrument"("documentId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenceInstrument_documentId_code_key" ON "ReferenceInstrument"("documentId", "code");

-- CreateIndex
CREATE INDEX "ReferenceSubtest_instrumentId_idx" ON "ReferenceSubtest"("instrumentId");

-- CreateIndex
CREATE INDEX "ReferenceSubtest_domainId_idx" ON "ReferenceSubtest"("domainId");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenceSubtest_instrumentId_code_key" ON "ReferenceSubtest"("instrumentId", "code");

-- CreateIndex
CREATE INDEX "InterpretationTemplate_domainId_idx" ON "InterpretationTemplate"("domainId");

-- CreateIndex
CREATE UNIQUE INDEX "InterpretationTemplate_domainId_level_version_key" ON "InterpretationTemplate"("domainId", "level", "version");

-- CreateIndex
CREATE UNIQUE INDEX "ObservationDomain_code_key" ON "ObservationDomain"("code");

-- CreateIndex
CREATE UNIQUE INDEX "RecommendationRule_code_key" ON "RecommendationRule"("code");

-- AddForeignKey
ALTER TABLE "ReferenceConstruct" ADD CONSTRAINT "ReferenceConstruct_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "ReferenceDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferenceDomain" ADD CONSTRAINT "ReferenceDomain_constructId_fkey" FOREIGN KEY ("constructId") REFERENCES "ReferenceConstruct"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferenceInstrument" ADD CONSTRAINT "ReferenceInstrument_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "ReferenceDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferenceSubtest" ADD CONSTRAINT "ReferenceSubtest_instrumentId_fkey" FOREIGN KEY ("instrumentId") REFERENCES "ReferenceInstrument"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReferenceSubtest" ADD CONSTRAINT "ReferenceSubtest_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "ReferenceDomain"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterpretationTemplate" ADD CONSTRAINT "InterpretationTemplate_domainId_fkey" FOREIGN KEY ("domainId") REFERENCES "ReferenceDomain"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "invitation" ADD COLUMN     "projectId" TEXT,
ADD COLUMN     "projectRoleId" TEXT,
ALTER COLUMN "companyRoleId" DROP NOT NULL;

-- CreateIndex
CREATE INDEX "invitation_projectId_idx" ON "invitation"("projectId");

-- AddForeignKey
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_projectRoleId_fkey" FOREIGN KEY ("projectRoleId") REFERENCES "project_role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

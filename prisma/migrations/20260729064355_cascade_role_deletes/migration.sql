-- DropForeignKey
ALTER TABLE "invitation" DROP CONSTRAINT "invitation_companyRoleId_fkey";

-- DropForeignKey
ALTER TABLE "organization_member" DROP CONSTRAINT "organization_member_companyRoleId_fkey";

-- DropForeignKey
ALTER TABLE "project_member" DROP CONSTRAINT "project_member_projectRoleId_fkey";

-- AddForeignKey
ALTER TABLE "organization_member" ADD CONSTRAINT "organization_member_companyRoleId_fkey" FOREIGN KEY ("companyRoleId") REFERENCES "company_role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invitation" ADD CONSTRAINT "invitation_companyRoleId_fkey" FOREIGN KEY ("companyRoleId") REFERENCES "company_role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_member" ADD CONSTRAINT "project_member_projectRoleId_fkey" FOREIGN KEY ("projectRoleId") REFERENCES "project_role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

import { prisma } from "@/server/db/client";

const meetingInclude = {
  createdBy: { select: { id: true, name: true, image: true } },
} as const;

export async function getMeetingsByProject(organizationId: string, projectId: string) {
  return prisma.meeting.findMany({
    where: { organizationId, projectId },
    include: meetingInclude,
    orderBy: { scheduledAt: "asc" },
  });
}

export interface CreateMeetingInput {
  title: string;
  description?: string;
  scheduledAt: Date;
  location?: string;
}

export async function createMeeting(
  organizationId: string,
  projectId: string,
  createdById: string,
  data: CreateMeetingInput,
) {
  return prisma.meeting.create({
    data: {
      organizationId,
      projectId,
      createdById,
      title: data.title,
      description: data.description || null,
      scheduledAt: data.scheduledAt,
      location: data.location || null,
    },
    include: meetingInclude,
  });
}

export interface UpdateMeetingInput {
  title?: string;
  description?: string | null;
  scheduledAt?: Date;
  location?: string | null;
}

export async function updateMeeting(organizationId: string, meetingId: string, data: UpdateMeetingInput) {
  await prisma.meeting.findFirstOrThrow({ where: { id: meetingId, organizationId } });
  return prisma.meeting.update({ where: { id: meetingId }, data, include: meetingInclude });
}

export async function deleteMeeting(organizationId: string, meetingId: string) {
  await prisma.meeting.findFirstOrThrow({ where: { id: meetingId, organizationId } });
  return prisma.meeting.delete({ where: { id: meetingId } });
}

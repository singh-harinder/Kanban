import { Status, Prisma } from "@/generated/prisma";

export type BoardWithCards = Prisma.BoardGetPayload<{
  include: {
    cards: {
      include: {
        assignedTo: true;
      };
    };
    createdBy: true;
  };
}>;

export const mockBoards: BoardWithCards[] = [
  {
    id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    name: "Product Roadmap Q4",
    createdById: "user-1",
    createdBy: {
      id: "user-1",
      name: "Alex Lee",
      email: "alex@example.com",
      username: "alex",
      displayUsername: "Alex",
      emailVerified: true,
      image: null,
      role: "USER",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    },
    createdAt: new Date("2024-09-01T10:00:00Z"),
    updatedAt: new Date("2024-10-01T08:00:00Z"),
    lastUpdated: new Date("2024-10-01T08:00:00Z"),
    status: Status.IN_PROGRESS,
    cards: [
      {
        id: "card-1",
        title: "Setup CI/CD",
        content: null,
        label: null,
        assignedToId: "user-1",
        assignedTo: {
          id: "user-1",
          name: "Alex Lee",
          email: "alex@example.com",
          username: "alex",
          displayUsername: "Alex",
          emailVerified: true,
          image: null,
          role: "USER",
          createdAt: new Date("2024-01-01"),
          updatedAt: new Date("2024-01-01"),
        },
        boardId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        createdAt: new Date("2024-09-02"),
        updatedAt: new Date("2024-09-02"),
      },
      {
        id: "card-2",
        title: "Write tests",
        content: null,
        label: null,
        assignedToId: null,
        assignedTo: null,
        boardId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        createdAt: new Date("2024-09-03"),
        updatedAt: new Date("2024-09-03"),
      },
    ],
  },
  {
    id: "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    name: "Marketing Campaign",
    createdById: "user-2",
    createdBy: {
      id: "user-2",
      name: "Sara M",
      email: "sara@example.com",
      username: "sara",
      displayUsername: "Sara",
      emailVerified: true,
      image: null,
      role: "USER",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    },
    createdAt: new Date("2024-08-15T09:00:00Z"),
    updatedAt: new Date("2024-10-01T05:00:00Z"),
    lastUpdated: new Date("2024-10-01T05:00:00Z"),
    status: Status.DONE,
    cards: [],
  },
  {
    id: "c3d4e5f6-a7b8-9012-cdef-123456789012",
    name: "Infrastructure Migration",
    createdById: "user-3",
    createdBy: {
      id: "user-3",
      name: "Ryan T",
      email: "ryan@example.com",
      username: "ryan",
      displayUsername: "Ryan",
      emailVerified: true,
      image: null,
      role: "USER",
      createdAt: new Date("2024-01-01"),
      updatedAt: new Date("2024-01-01"),
    },
    createdAt: new Date("2024-07-20T11:00:00Z"),
    updatedAt: new Date("2024-09-30T10:00:00Z"),
    lastUpdated: new Date("2024-09-30T10:00:00Z"),
    status: Status.CRITICAL,
    cards: [],
  },
];

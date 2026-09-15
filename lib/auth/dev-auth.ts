import "server-only";

export type DevUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export const DEV_USERS: DevUser[] = [
  {
    id: "dev-super-admin",
    email: "admin@cloudops.local",
    name: "Infranoro Admin",
    role: "SUPER_ADMIN",
  },
  {
    id: "dev-cloud-admin",
    email: "cloudadmin@cloudops.local",
    name: "Cloud Admin",
    role: "CLOUD_ADMIN",
  },
  {
    id: "dev-devops-engineer",
    email: "devops@cloudops.local",
    name: "DevOps Engineer",
    role: "DEVOPS_ENGINEER",
  },
  {
    id: "dev-viewer",
    email: "viewer@cloudops.local",
    name: "Infranoro Viewer",
    role: "VIEWER",
  },
];

export function getDevUser(userId: string): DevUser | undefined {
  return DEV_USERS.find((user) => user.id === userId);
}

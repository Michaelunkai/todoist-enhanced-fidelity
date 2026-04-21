import { AppError } from "@/server/errors";
import { forbidCrossWorkspaceAccess } from "@/server/auth/workspace";

describe("forbidCrossWorkspaceAccess", () => {
  it("allows matching workspace ids", () => {
    expect(() =>
      forbidCrossWorkspaceAccess("workspace-1", "workspace-1"),
    ).not.toThrow();
  });

  it("throws when workspace ids diverge", () => {
    expect(() => forbidCrossWorkspaceAccess("workspace-a", "workspace-b")).toThrow(
      AppError,
    );
  });
});

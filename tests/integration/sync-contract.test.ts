import { syncEnvelopeSchema } from "@/server/sync/contracts";

describe("syncEnvelopeSchema", () => {
  it("accepts a valid task.create command envelope", () => {
    const envelope = syncEnvelopeSchema.parse({
      commandType: "task.create",
      clientRequestId: "req-1",
      payload: {
        title: "Ship the feature",
        description: "Validate and persist the task",
        priority: 2,
      },
    });

    expect(envelope.commandType).toBe("task.create");
  });

  it("rejects a missing task title", () => {
    expect(() =>
      syncEnvelopeSchema.parse({
        commandType: "task.create",
        clientRequestId: "req-2",
        payload: {
          title: "",
        },
      }),
    ).toThrow();
  });
});

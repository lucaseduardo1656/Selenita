import {
  ComponentData,
  createContainer,
  isAttachment,
  withProperties,
} from "@magicyan/discord";

import { MessageFlags } from "discord.js";

type UnusedProps =
  | "content"
  | "embeds"
  | "components"
  | "ephemeral"
  | "fetchReply";

type ResFunction = <R extends Record<string, any>>(
  ...components: ComponentData[]
) => R & {
  with(options: Partial<Omit<R, UnusedProps>>): R;
};

type Res = {
  [K in keyof typeof constants.colors]: ResFunction;
};

export const res: Res = Object.keys(constants.colors).reduce((acc, key) => {
  const color = (constants.colors as Record<string, string>)[key];

  const fn: ResFunction = function <R extends Record<string, any>>(
    ...components: ComponentData[]
  ) {
    const container = createContainer(color, components);
    const files = components.filter(isAttachment);

    const defaults = {
      files,
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
      components: [container],
    } as unknown as R;

    const withFunc = (options: Partial<Omit<R, UnusedProps>> = {}) => {
      // Não mutamos `options`; criamos valores mesclados novos.
      const incomingFlags = Array.isArray((options as any).flags)
        ? (options as any).flags
        : [];

      const mergedFlags = Array.from(
        new Set([
          MessageFlags.IsComponentsV2,
          MessageFlags.Ephemeral,
          ...incomingFlags,
        ]),
      );

      const incomingFiles = Array.isArray((options as any).files)
        ? (options as any).files
        : [];

      const mergedFiles = [...files, ...incomingFiles];

      const result = {
        ...defaults,
        ...options,
        flags: mergedFlags,
        files: mergedFiles,
        components: (options as any).components ?? (defaults as any).components,
      } as R;

      return result;
    };

    return withProperties(defaults, { with: withFunc }) as R & {
      with(options: Partial<Omit<R, UnusedProps>>): R;
    };
  };

  (acc as any)[key] = fn;
  return acc;
}, {} as Res);

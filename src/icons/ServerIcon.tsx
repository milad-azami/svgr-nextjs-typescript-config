// src/icons/ServerIcon.tsx
import * as React from "react";

import {
  registry,
  type Variant,
  type IconName,
  type IconLoader,
} from "./registry";

type Props<V extends Variant> = {
  variant: V;
  name: IconName<V>;
  size?: number | string;
  className?: string;
  title?: string;
};

export default async function ServerIcon<V extends Variant>({
  variant,
  name,
  size,
  className,
  title,
}: Props<V>) {
  const loader = registry[variant][name] as IconLoader;

  const { default: Icon } = await loader();

  const ariaProps = title
    ? ({ role: "img", "aria-label": title } as const)
    : ({ "aria-hidden": true } as const);

  return (
    <Icon
      width={size}
      height={size}
      className={className}
      title={title}
      focusable={false}
      {...ariaProps}
    />
  );
}

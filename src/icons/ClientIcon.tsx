"use client";

import dynamic from "next/dynamic";
import * as React from "react";

import { registry, type Variant, type IconName, IconLoader } from "./registry";

type IconProps = React.SVGProps<SVGSVGElement> & {
  title?: string;
  size?: number | string;
};

type Props<V extends Variant> = {
  variant: V;
  name: IconName<V>;
  size?: number | string;
  className?: string;
  title?: string;
  ssr?: boolean;
};

export default function ClientIcon<V extends Variant>({
  variant,
  name,
  size = 24,
  className,
  title,
  ssr = false,
}: Props<V>) {
  const loader = registry[variant][name] as IconLoader;

  const Icon = React.useMemo(
    () =>
      dynamic<IconProps>(async () => (await loader()).default, {
        ssr,
        loading: () => <span className={className} aria-hidden />,
      }),
    [loader, ssr, className]
  );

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

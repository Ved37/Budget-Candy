import React from "react";
import { cn } from "@/lib/utils";

/* ==================== HEADINGS ==================== */

interface HeadingProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  className?: string;
}

export const H1: React.FC<HeadingProps> = ({
  children,
  className,
  ...props
}) => (
  <h1 className={cn("h1 font-modak", className)} {...props}>
    {children}
  </h1>
);

export const H2: React.FC<HeadingProps> = ({
  children,
  className,
  ...props
}) => (
  <h2 className={cn("h2 font-fascinate", className)} {...props}>
    {children}
  </h2>
);

export const H3: React.FC<HeadingProps> = ({
  children,
  className,
  ...props
}) => (
  <h3 className={cn("h3 font-dyna", className)} {...props}>
    {children}
  </h3>
);

export const H4: React.FC<HeadingProps> = ({
  children,
  className,
  ...props
}) => (
  <h4 className={cn("h4 font-ribeye", className)} {...props}>
    {children}
  </h4>
);

/* ==================== BODY TEXT ==================== */

interface BodyProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children: React.ReactNode;
  className?: string;
}

export const Body: React.FC<BodyProps> = ({
  children,
  className,
  ...props
}) => (
  <p className={cn("body font-fredoka", className)} {...props}>
    {children}
  </p>
);

export const Label: React.FC<BodyProps & { htmlFor?: string }> = ({
  children,
  className,
  ...props
}) => {
  const restProps = props as React.LabelHTMLAttributes<HTMLLabelElement>;
  const { htmlFor } = restProps;
  return (
    <label htmlFor={htmlFor} className={cn("label font-dyna", className)}>
      {children}
    </label>
  );
};

/* ==================== AMOUNT / CURRENCY ==================== */

interface AmountProps extends React.HTMLAttributes<HTMLSpanElement> {
  value: number;
  variant?: "income" | "expense" | "debt" | "neutral" | "savings" | "gic";
  symbol?: string;
  decimals?: number;
  className?: string;
}

export const Amount: React.FC<AmountProps> = ({
  value,
  variant = "neutral",
  symbol = "$",
  decimals = 2,
  className,
  ...props
}) => {
  const formatted = new Intl.NumberFormat("en-CA", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

  const colorMap = {
    income: "text-mint-600",
    expense: "text-peach-600",
    debt: "text-pink-700",
    neutral: "text-text-primary",
    savings: "text-lavender-600",
    gic: "text-purple-600",
  };

  return (
    <span
      className={cn(
        "amount font-mono font-medium",
        colorMap[variant],
        className,
      )}
      {...props}
    >
      {symbol}
      {formatted}
    </span>
  );
};

/* Large version for KPI cards */

export const AmountLarge: React.FC<AmountProps> = ({
  value,
  variant = "neutral",
  symbol = "$",
  decimals = 0,
  className,
  ...props
}) => {
  const formatted = new Intl.NumberFormat("en-CA", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);

  const colorMap = {
    income: "text-mint-600",
    expense: "text-peach-600",
    debt: "text-pink-700",
    neutral: "text-text-primary",
    savings: "text-lavender-600",
    gic: "text-orchid",
  };

  return (
    <span
      className={cn(
        "amount-large font-mono font-medium text-text-3xl",
        colorMap[variant],
        className,
      )}
      {...props}
    >
      {symbol}
      {formatted}
    </span>
  );
};

/* ==================== BADGE ==================== */

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  children: React.ReactNode;
  variant?:
    | "active"
    | "inactive"
    | "high"
    | "medium"
    | "low"
    | "gic"
    | "locked"
    | "new";
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = "active",
  className,
  ...props
}) => {
  const variantMap = {
    active: "badge-active",
    inactive: "badge-inactive",
    high: "badge-high",
    medium: "badge-medium",
    low: "badge-low",
    gic: "badge-gic",
    locked: "badge-locked",
    new: "badge-new",
  };

  return (
    <span className={cn("badge", variantMap[variant], className)} {...props}>
      {children}
    </span>
  );
};

"use client";

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";

type TabsValue = string;

interface TabsContextValue {
  activeTab: TabsValue;
  setActiveTab: (value: TabsValue) => void;
}

const TabsContext = createContext<TabsContextValue | undefined>(undefined);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error("Tabs components must be used within <Tabs>");
  }
  return ctx;
}

export interface TabsProps {
  defaultValue: TabsValue;
  children: React.ReactNode;
  className?: string;
  onChange?: (value: TabsValue) => void;
}

/**
 * Root Tabs component.
 * Usage:
 *   <Tabs defaultValue="one">
 *     <Tabs.List>
 *       <Tabs.Tab value="one">One</Tabs.Tab>
 *       <Tabs.Tab value="two">Two</Tabs.Tab>
 *     </Tabs.List>
 *     <Tabs.Panels>
 *       <Tabs.Panel value="one">Panel one</Tabs.Panel>
 *       <Tabs.Panel value="two">Panel two</Tabs.Panel>
 *     </Tabs.Panels>
 *   </Tabs>
 */
const TabsRoot: React.FC<TabsProps> = ({ defaultValue, children, className = "", onChange }) => {
  const [activeTab, setActiveTab] = useState<TabsValue>(defaultValue);

  const handleSetActive = useCallback(
    (value: TabsValue) => {
      setActiveTab(value);
      if (onChange) onChange(value);
    },
    [onChange]
  );

  const value = useMemo(
    () => ({
      activeTab,
      setActiveTab: handleSetActive,
    }),
    [activeTab, handleSetActive]
  );

  return (
    <TabsContext.Provider value={value}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

export interface TabListProps {
  children: React.ReactNode;
  className?: string;
}

const TabList: React.FC<TabListProps> = ({ children, className = "" }) => {
  return (
    <div role="tablist" className={className}>
      {children}
    </div>
  );
};

export interface TabTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: TabsValue;
  children: React.ReactNode;
  className?: string;
}

const TabTrigger: React.FC<TabTriggerProps> = ({
  value,
  children,
  className = "",
  ...buttonProps
}) => {
  const { activeTab, setActiveTab } = useTabsContext();
  const selected = activeTab === value;

  return (
    <button
      role="tab"
      type="button"
      aria-selected={selected}
      onClick={() => setActiveTab(value)}
      className={className}
      {...buttonProps}
    >
      {children}
    </button>
  );
};

export interface TabPanelsProps {
  children: React.ReactNode;
  className?: string;
}

const TabPanels: React.FC<TabPanelsProps> = ({ children, className = "" }) => {
  return <div className={className}>{children}</div>;
};

export interface TabPanelProps {
  value: TabsValue;
  children: React.ReactNode;
  className?: string;
}

const TabPanel: React.FC<TabPanelProps> = ({ value, children, className = "" }) => {
  const { activeTab } = useTabsContext();
  if (activeTab !== value) return null;

  return (
    <div role="tabpanel" className={className}>
      {children}
    </div>
  );
};

// Build a composite Tabs component with static members to minimise breaking changes
const Tabs = Object.assign(TabsRoot, {
  List: TabList,
  Tab: TabTrigger,
  Panels: TabPanels,
  Panel: TabPanel,
});

export { Tabs, TabList, TabTrigger, TabPanels, TabPanel };
export default Tabs;

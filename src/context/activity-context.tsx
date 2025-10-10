'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Activity = {
  id: string;
  type: "Skin Analysis" | "Voice Triage" | "Urine Strip" | "Doctor Consult";
  date: string;
  result: string;
  status: "Completed" | "Follow-up";
};

interface ActivityContextType {
  activities: Activity[];
  addActivity: (activity: Omit<Activity, 'id' | 'date'>) => void;
}

const ActivityContext = createContext<ActivityContextType | undefined>(undefined);

export const ActivityProvider = ({ children }: { children: ReactNode }) => {
  const [activities, setActivities] = useState<Activity[]>([
    {
      id: "REC003",
      type: "Doctor Consult",
      date: "2023-10-25",
      result: "Prescription Added",
      status: "Follow-up",
    },
    {
      id: "REC004",
      type: "Urine Strip",
      date: "2023-10-24",
      result: "Normal",
      status: "Completed",
    },
  ]);

  const addActivity = (activity: Omit<Activity, 'id' | 'date'>) => {
    const newActivity: Activity = {
      ...activity,
      id: `REC${String(Date.now()).slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  return (
    <ActivityContext.Provider value={{ activities, addActivity }}>
      {children}
    </ActivityContext.Provider>
  );
};

export const useActivity = () => {
  const context = useContext(ActivityContext);
  if (context === undefined) {
    throw new Error('useActivity must be used within an ActivityProvider');
  }
  return context;
};

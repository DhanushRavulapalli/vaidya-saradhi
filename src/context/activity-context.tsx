'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

export type Activity = {
  id: string;
  type: "Skin Analysis" | "Voice Triage" | "Urine Strip" | "Doctor Consult";
  date: string;
  result: string;
  status: "Completed" | "Follow-up";
};

export type AiDiagnosis = {
  id: string;
  date: string;
  type: "Skin Analysis" | "Voice Triage";
  result: string;
  imageId: string | null;
};

interface ActivityContextType {
  activities: Activity[];
  addActivity: (activity: Omit<Activity, 'id' | 'date'>) => void;
  aiDiagnoses: AiDiagnosis[];
  addAiDiagnosis: (diagnosis: Omit<AiDiagnosis, 'id' | 'date'>) => void;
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

  const [aiDiagnoses, setAiDiagnoses] = useState<AiDiagnosis[]>([
      { id: '1', date: "2023-10-27", type: "Skin Analysis", result: "Eczema (70%)", imageId: "skinRash" },
      { id: '2', date: "2023-10-26", type: "Voice Triage", result: "Common Cold (85%)", imageId: null },
  ]);

  const addActivity = (activity: Omit<Activity, 'id' | 'date'>) => {
    const newActivity: Activity = {
      ...activity,
      id: `REC${String(Date.now()).slice(-4)}`,
      date: new Date().toISOString().split('T')[0],
    };
    setActivities(prev => [newActivity, ...prev]);
  };

  const addAiDiagnosis = (diagnosis: Omit<AiDiagnosis, 'id'|'date'>) => {
    const newDiagnosis: AiDiagnosis = {
        ...diagnosis,
        id: `DIA${String(Date.now()).slice(-4)}`,
        date: new Date().toISOString().split('T')[0],
    };
    setAiDiagnoses(prev => [newDiagnosis, ...prev]);
  };

  return (
    <ActivityContext.Provider value={{ activities, addActivity, aiDiagnoses, addAiDiagnosis }}>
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

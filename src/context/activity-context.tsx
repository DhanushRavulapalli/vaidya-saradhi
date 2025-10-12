
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useMemo } from 'react';
import { useFirebase } from '@/firebase';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';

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
  currentDiagnosticId: string | null;
  primaryDisease: string | null;
  setLatestDiagnostic: (diagId: string, disease: string) => void;
}

const ActivityContext = createContext<ActivityContextType | undefined>(undefined);

export const ActivityProvider = ({ children }: { children: ReactNode }) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [aiDiagnoses, setAiDiagnoses] = useState<AiDiagnosis[]>([]);
  const [currentDiagnosticId, setCurrentDiagnosticId] = useState<string | null>(null);
  const [primaryDisease, setPrimaryDisease] = useState<string | null>(null);

  const { firestore, user, isUserLoading } = useFirebase();

  const latestDiagnosticQuery = useMemo(() => {
    if (!firestore || !user?.uid) return null;
    return query(
      collection(firestore, `users/${user.uid}/diagnostics`),
      orderBy('createdAt', 'desc'),
      limit(1)
    );
  }, [firestore, user?.uid]);

  useEffect(() => {
    if (isUserLoading) return; // Wait until user state is resolved.

    if (!latestDiagnosticQuery) {
      setCurrentDiagnosticId(null);
      setPrimaryDisease(null);
      return;
    }
    
    const unsubscribe = onSnapshot(latestDiagnosticQuery, (snapshot) => {
        if (!snapshot.empty) {
            const latestDiag = snapshot.docs[0];
            const data = latestDiag.data();
            setCurrentDiagnosticId(latestDiag.id);
            setPrimaryDisease(data.primaryDisease);
        } else {
            setCurrentDiagnosticId(null);
            setPrimaryDisease(null);
        }
    }, (error) => {
        console.error("Error fetching latest diagnostic:", error);
        setCurrentDiagnosticId(null);
        setPrimaryDisease(null);
    });

    return () => unsubscribe();
  }, [latestDiagnosticQuery, isUserLoading]);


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

  const setLatestDiagnostic = (diagId: string, disease: string) => {
      setCurrentDiagnosticId(diagId);
      setPrimaryDisease(disease);
  }

  return (
    <ActivityContext.Provider value={{ activities, addActivity, aiDiagnoses, addAiDiagnosis, currentDiagnosticId, primaryDisease, setLatestDiagnostic }}>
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

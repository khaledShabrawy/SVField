// services/dataService.ts
import { GoogleGenAI } from "@google/genai";
import { AgentLocation, Customer, KpiData, LatLng, SalesRep, Supervisor, User, Visit, VisitType } from '../types';
import { auth, db } from '../firebase'; // Import Firebase instances
import {
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  where,
  updateDoc
} from "firebase/firestore";

// Initialize GoogleGenAI for the AI chat assistant
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const CHAT_MODEL = 'gemini-2.5-flash';

// --- MOCK DATA (for initial state/fallback, will be mostly replaced by Firebase) ---
// Update MOCK_USERS to use email as identifier for Firebase login compatibility
const MOCK_USERS: User[] = [
  { id: 'admin_uid', username: 'admin', email: 'admin@example.com', role: 'admin', name: 'مدير النظام' },
  { id: 'sup1_uid', username: 'ahmed', email: 'ahmed@example.com', role: 'supervisor', name: 'أحمد محمود', region: 'القاهرة', supervisorId: 'sup1' },
  { id: 'rep1_uid', username: 'mohamed', email: 'mohamed@example.com', role: 'salesRep', name: 'محمد جمال', region: 'القاهرة', supervisorId: 'rep1' },
];

const MOCK_SUPERVISORS: Supervisor[] = [
  { id: 'sup1', name: 'أحمد محمود', region: 'القاهرة' },
  { id: 'sup2', name: 'فاطمة علي', region: 'الجيزة' },
  { id: 'sup3', name: 'يوسف خالد', region: 'الاسكندرية' },
];

const MOCK_SALES_REPS: SalesRep[] = [
  { id: 'rep1', supervisorId: 'sup1', name: 'محمد جمال', region: 'القاهرة' },
  { id: 'rep2', supervisorId: 'sup1', name: 'سارة حسن', region: 'القاهرة' },
  { id: 'rep3', supervisorId: 'sup2', name: 'علياء طارق', region: 'الجيزة' },
  { id: 'rep4', supervisorId: 'sup3', name: 'محمود السيد', region: 'الاسكندرية' },
];

const MOCK_CUSTOMERS: Customer[] = [
  { id: 'cust1', name: 'بقالة الأمانة', address: 'شارع الهرم, الجيزة', location: { latitude: 30.012, longitude: 31.215 }, phone: '01012345678', photoUrl: 'https://via.placeholder.com/100/FF0000/FFFFFF?text=Amana' },
  { id: 'cust2', name: 'سوبر ماركت السعادة', address: 'مدينة نصر, القاهرة', location: { latitude: 30.061, longitude: 31.332 }, phone: '01123456789', photoUrl: 'https://via.placeholder.com/100/0000FF/FFFFFF?text=Saada' },
  { id: 'cust3', name: 'حلواني النيل', address: 'شارع فؤاد, الاسكندرية', location: { latitude: 31.200, longitude: 29.918 }, phone: '01234567890', photoUrl: 'https://via.placeholder.com/100/00FF00/FFFFFF?text=Nile' },
  { id: 'cust4', name: 'هايبر وان', address: 'الشيخ زايد, الجيزة', location: { latitude: 30.082, longitude: 30.938 }, phone: '01098765432' },
  { id: 'cust5', name: 'مخبز الأمل', address: 'المعادي, القاهرة', location: { latitude: 29.965, longitude: 31.250 }, phone: '01511223344' },
  { id: 'cust6', name: 'صيدلية الرضا', address: 'الدقي, الجيزة', location: { latitude: 30.043, longitude: 31.203 }, phone: '01055667788' },
];

const MOCK_VISITS: Visit[] = [
  {
    id: 'visit1', supervisorId: 'sup1', salesRepId: 'rep1', customerId: 'cust1',
    type: VisitType.Planned, date: '2024-07-20', notes: 'متابعة عروض رمضان', isCompleted: true,
    checkInTime: '2024-07-20T10:00:00Z', checkOutTime: '2024-07-20T10:30:00Z',
    planogramComplianceScore: 85, aiFeedback: 'مستوى جيد من الالتزام بالبلانوجرام.'
  },
  {
    id: 'visit2', supervisorId: 'sup1', salesRepId: 'rep1', customerId: 'cust2',
    type: VisitType.Actual, date: '2024-07-20', location: { latitude: 30.061, longitude: 31.332 },
    notes: 'عرض منتجات جديدة', planogramPhotoUrl: 'https://picsum.photos/400/300?random=1', isCompleted: true,
    checkInTime: '2024-07-20T11:00:00Z', checkOutTime: '2024-07-20T11:45:00Z',
    planogramComplianceScore: 92, aiFeedback: 'امتثال ممتاز للبلانوجرام.'
  },
  {
    id: 'visit3', supervisorId: 'sup2', salesRepId: 'rep3', customerId: 'cust1',
    type: VisitType.Planned, date: '2024-07-21', notes: 'عرض خاص', isCompleted: false,
  },
  {
    id: 'visit4', supervisorId: 'sup1', salesRepId: 'rep2', customerId: 'cust2',
    type: VisitType.Planned, date: '2024-07-22', notes: 'زيارة متابعة', isCompleted: false,
  },
  {
    id: 'visit5', supervisorId: 'sup3', salesRepId: 'rep4', customerId: 'cust3',
    type: VisitType.Actual, date: '2024-07-21', location: { latitude: 31.200, longitude: 29.918 },
    notes: 'تجديد التعاقد', planogramPhotoUrl: 'https://picsum.photos/400/300?random=2', isCompleted: true,
    checkInTime: '2024-07-21T14:00:00Z', checkOutTime: '2024-07-21T14:55:00Z',
    planogramComplianceScore: 78, aiFeedback: 'بعض SKUs المفقودة، بحاجة إلى تحسين.'
  },
  {
    id: 'visit6', supervisorId: 'sup1', salesRepId: 'rep1', customerId: 'cust5',
    type: VisitType.Planned, date: '2024-07-22', notes: 'زيارة منتظمة', isCompleted: false,
  },
  {
    id: 'visit7', supervisorId: 'sup2', salesRepId: 'rep3', customerId: 'cust6',
    type: VisitType.Actual, date: '2024-07-22', location: { latitude: 30.043, longitude: 31.203 },
    notes: 'تقديم عينات', planogramPhotoUrl: 'https://picsum.photos/400/300?random=3', isCompleted: true,
    checkInTime: '2024-07-22T09:30:00Z', checkOutTime: '2024-07-22T10:15:00Z',
    planogramComplianceScore: 89, aiFeedback: 'جيد جدًا، امتثال عالي.'
  },
];

const MOCK_AGENT_LOCATIONS: AgentLocation[] = [
  { id: 'sup1', name: 'أحمد محمود', type: 'supervisor', currentLocation: { latitude: 30.05, longitude: 31.25 }, lastUpdated: new Date().toISOString(), visitsCompletedToday: 2, routeCompliancePercentage: 90 },
  { id: 'rep1', name: 'محمد جمال', type: 'salesRep', currentLocation: { latitude: 30.01, longitude: 31.22 }, lastUpdated: new Date().toISOString(), visitsCompletedToday: 1, routeCompliancePercentage: 85 },
  { id: 'rep2', name: 'سارة حسن', type: 'salesRep', currentLocation: { latitude: 30.07, longitude: 31.30 }, lastUpdated: new Date().toISOString(), visitsCompletedToday: 0, routeCompliancePercentage: 70 }, // Below 80%
  { id: 'sup2', name: 'فاطمة علي', type: 'supervisor', currentLocation: { latitude: 30.03, longitude: 31.20 }, lastUpdated: new Date().toISOString(), visitsCompletedToday: 1, routeCompliancePercentage: 95 },
  { id: 'rep3', name: 'علياء طارق', type: 'salesRep', currentLocation: { latitude: 30.04, longitude: 31.21 }, lastUpdated: new Date().toISOString(), visitsCompletedToday: 1, routeCompliancePercentage: 80 },
];

let agentLocations: AgentLocation[] = [...MOCK_AGENT_LOCATIONS];

// --- Firebase Collections ---
const usersCollection = collection(db, "users");
const supervisorsCollection = collection(db, "supervisors");
const salesRepsCollection = collection(db, "salesReps");
const customersCollection = collection(db, "customers");
const visitsCollection = collection(db, "visits");


export const dataService = {
  // --- Authentication ---
  login: async (email: string, password: string): Promise<User | null> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const userDoc = await getDoc(doc(usersCollection, user.uid));
      if (userDoc.exists()) {
        return { id: user.uid, ...userDoc.data() } as User;
      } else {
        // If user not in 'users' collection, but authenticated, log them out.
        await signOut(auth);
        throw new Error('User profile not found in database.');
      }
    } catch (error) {
      console.error("Firebase login error:", error);
      throw error;
    }
  },

  logout: async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Firebase logout error:", error);
      throw error;
    }
  },

  // --- Supervisors ---
  getSupervisors: async (): Promise<Supervisor[]> => {
    const q = query(supervisorsCollection);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Supervisor[];
  },

  getSupervisorById: async (id: string): Promise<Supervisor | undefined> => {
    const docRef = doc(supervisorsCollection, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Supervisor;
    }
    return undefined;
  },

  addSupervisor: async (newSupervisor: Omit<Supervisor, 'id'>): Promise<Supervisor> => {
    const docRef = await addDoc(supervisorsCollection, newSupervisor);
    return { id: docRef.id, ...newSupervisor };
  },

  updateSupervisor: async (updatedSupervisor: Supervisor): Promise<Supervisor> => {
    const docRef = doc(supervisorsCollection, updatedSupervisor.id);
    await setDoc(docRef, updatedSupervisor);
    return updatedSupervisor;
  },

  deleteSupervisor: async (id: string): Promise<void> => {
    // Delete associated sales reps first
    const salesRepsToDeleteQuery = query(salesRepsCollection, where("supervisorId", "==", id));
    const salesRepsSnapshot = await getDocs(salesRepsToDeleteQuery);
    const deleteSalesRepPromises = salesRepsSnapshot.docs.map(d => deleteDoc(doc(salesRepsCollection, d.id)));
    await Promise.all(deleteSalesRepPromises);

    // Then delete the supervisor
    const docRef = doc(supervisorsCollection, id);
    await deleteDoc(docRef);
  },

  // --- Sales Representatives ---
  getSalesReps: async (): Promise<SalesRep[]> => {
    const q = query(salesRepsCollection);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as SalesRep[];
  },
  getSalesRepsBySupervisorId: async (supervisorId: string): Promise<SalesRep[]> => {
    const q = query(salesRepsCollection, where("supervisorId", "==", supervisorId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as SalesRep[];
  },

  addSalesRep: async (newSalesRep: Omit<SalesRep, 'id'>): Promise<SalesRep> => {
    const docRef = await addDoc(salesRepsCollection, newSalesRep);
    return { id: docRef.id, ...newSalesRep };
  },

  updateSalesRep: async (updatedSalesRep: SalesRep): Promise<SalesRep> => {
    const docRef = doc(salesRepsCollection, updatedSalesRep.id);
    await setDoc(docRef, updatedSalesRep);
    return updatedSalesRep;
  },

  deleteSalesRep: async (id: string): Promise<void> => {
    const docRef = doc(salesRepsCollection, id);
    await deleteDoc(docRef);
  },

  // --- Customers ---
  getCustomers: async (): Promise<Customer[]> => {
    const q = query(customersCollection);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Customer[];
  },
  addCustomer: async (newCustomer: Omit<Customer, 'id'>): Promise<Customer> => {
    const docRef = await addDoc(customersCollection, newCustomer);
    return { id: docRef.id, ...newCustomer };
  },
  updateCustomer: async (updatedCustomer: Customer): Promise<Customer> => {
    const docRef = doc(customersCollection, updatedCustomer.id);
    await setDoc(docRef, updatedCustomer); // Use setDoc to replace, or updateDoc to merge
    return updatedCustomer;
  },

  // --- Visits ---
  getVisits: async (): Promise<Visit[]> => {
    const q = query(visitsCollection);
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Visit[];
  },
  getVisitById: async (id: string): Promise<Visit | undefined> => {
    const docRef = doc(visitsCollection, id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Visit;
    }
    return undefined;
  },
  getPlannedVisitsBySupervisorId: async (supervisorId: string): Promise<Visit[]> => {
    const q = query(visitsCollection, where("supervisorId", "==", supervisorId), where("type", "==", VisitType.Planned));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Visit[];
  },

  getVisitsBySupervisorId: async (supervisorId: string): Promise<Visit[]> => {
    const q = query(visitsCollection, where("supervisorId", "==", supervisorId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Visit[];
  },

  addVisit: async (newVisit: Omit<Visit, 'id'>): Promise<Visit> => {
    const docRef = await addDoc(visitsCollection, newVisit);
    return { id: docRef.id, ...newVisit };
  },
  updateVisit: async (updatedVisit: Visit): Promise<Visit> => {
    const docRef = doc(visitsCollection, updatedVisit.id);
    await setDoc(docRef, updatedVisit); // Use setDoc to replace, or updateDoc to merge
    return updatedVisit;
  },

  // --- KPIs ---
  getKpiData: async (supervisorId?: string): Promise<KpiData[]> => {
    const allSupervisors = await dataService.getSupervisors();
    const allVisits = await dataService.getVisits();
    const allCustomers = await dataService.getCustomers(); // To simulate new customers if needed
    
    let filteredSupervisors = supervisorId
      ? allSupervisors.filter(sup => sup.id === supervisorId)
      : allSupervisors;

    const kpis: KpiData[] = [];

    for (const supervisor of filteredSupervisors) {
      const supervisorVisits = allVisits.filter(v => v.supervisorId === supervisor.id);
      const completedVisits = supervisorVisits.filter(v => v.isCompleted).length;
      const totalPlannedVisits = supervisorVisits.filter(v => v.type === VisitType.Planned).length;

      // Simulate new customers added by this supervisor's team
      // For a real app, 'newCustomersAdded' would be tracked more explicitly, e.g., in a customer record field.
      const newCustomers = allCustomers.filter(c => 
        supervisorVisits.some(v => v.customerId === c.id && new Date(v.date).getMonth() === new Date().getMonth()) // Example: customers visited this month
      ).length;


      const actualVisits = supervisorVisits.filter(v => v.type === VisitType.Actual || (v.type === VisitType.Planned && v.isCompleted));
      const uniqueVisitDates = new Set(actualVisits.map(v => new Date(v.date).toDateString())).size;
      const dailyVisitRate = uniqueVisitDates > 0 ? actualVisits.length / uniqueVisitDates : 0;

      const onTimeVisits = actualVisits.filter(v => {
        // Simple mock: assume a visit is "on-time" if completed within the same day as planned (if planned)
        const planned = supervisorVisits.find(pv => pv.customerId === v.customerId && pv.type === VisitType.Planned && pv.date === v.date);
        return planned ? true : false; // If there was a planned visit for this customer on this day, count as on-time
      }).length;
      const onTimeExecutionPercentage = actualVisits.length > 0 ? (onTimeVisits / actualVisits.length) * 100 : 0;

      const compliantPlanograms = actualVisits.filter(v => (v.planogramComplianceScore || 0) >= 80).length; // Score >= 80 is compliant
      const planogramAccuracyPercentage = actualVisits.filter(v => v.planogramPhotoUrl).length > 0
        ? (compliantPlanograms / actualVisits.filter(v => v.planogramPhotoUrl).length) * 100
        : 0;


      kpis.push({
        supervisorId: supervisor.id,
        supervisorName: supervisor.name,
        visitsCompleted: completedVisits,
        totalPlannedVisits: totalPlannedVisits,
        newCustomersAdded: newCustomers,
        dailyVisitRate: parseFloat(dailyVisitRate.toFixed(1)),
        onTimeExecutionPercentage: parseFloat(onTimeExecutionPercentage.toFixed(1)),
        planogramAccuracyPercentage: parseFloat(planogramAccuracyPercentage.toFixed(1)),
      });
    }

    return kpis;
  },

  // --- Live Map Agent Locations (still mocked for movement simulation) ---
  getAgentLocations: async (): Promise<AgentLocation[]> => {
    // In a real Firebase setup, these would be fetched from a 'agentLocations' collection
    // and updated in real-time via background processes or client-side updates.
    // For now, we keep the mock simulation for dynamic movement.
    // A real implementation would query Firestore for locations.
    const fetchedSupervisors = await dataService.getSupervisors();
    const fetchedSalesReps = await dataService.getSalesReps();
    const allVisits = await dataService.getVisits();

    const allAgents: AgentLocation[] = [];

    // Add supervisors to agents
    for (const sup of fetchedSupervisors) {
      const supVisitsToday = allVisits.filter(v => v.supervisorId === sup.id && v.isCompleted && v.date === new Date().toISOString().split('T')[0]).length;
      const existingAgent = agentLocations.find(a => a.id === sup.id && a.type === 'supervisor');
      
      allAgents.push({
        id: sup.id,
        name: sup.name,
        type: 'supervisor',
        currentLocation: existingAgent?.currentLocation || { latitude: 30.05 + (Math.random() - 0.5) * 0.1, longitude: 31.25 + (Math.random() - 0.5) * 0.1 },
        lastUpdated: existingAgent?.lastUpdated || new Date().toISOString(),
        visitsCompletedToday: supVisitsToday,
        routeCompliancePercentage: existingAgent?.routeCompliancePercentage || Math.floor(Math.random() * 30) + 70, // Mock compliance
      });
    }

    // Add sales reps to agents
    for (const rep of fetchedSalesReps) {
      const repVisitsToday = allVisits.filter(v => v.salesRepId === rep.id && v.isCompleted && v.date === new Date().toISOString().split('T')[0]).length;
      const existingAgent = agentLocations.find(a => a.id === rep.id && a.type === 'salesRep');

      allAgents.push({
        id: rep.id,
        name: rep.name,
        type: 'salesRep',
        currentLocation: existingAgent?.currentLocation || { latitude: 30.01 + (Math.random() - 0.5) * 0.1, longitude: 31.22 + (Math.random() - 0.5) * 0.1 },
        lastUpdated: existingAgent?.lastUpdated || new Date().toISOString(),
        visitsCompletedToday: repVisitsToday,
        routeCompliancePercentage: existingAgent?.routeCompliancePercentage || Math.floor(Math.random() * 30) + 70, // Mock compliance
      });
    }

    // Simulate some movement for existing agents in the local state
    const updatedLocations = allAgents.map(agent => ({
      ...agent,
      currentLocation: {
        latitude: agent.currentLocation.latitude + (Math.random() - 0.5) * 0.002,
        longitude: agent.currentLocation.longitude + (Math.random() - 0.5) * 0.002,
      },
      lastUpdated: new Date().toISOString(),
    }));
    agentLocations = updatedLocations; // Update the local mock state for next call
    return updatedLocations;
  },
  
  // No simulateDelay for agent locations, as it's meant to be live/fast.
  // We simulate delays for other Firebase operations to reflect network latency.
  // Original line 383: ), was here and removed.

  // AI Insights for Dashboard (still mocked)
  getAIInsights: async (type: 'summary' | 'expansion' | 'alerts'): Promise<string> => {
    // In a real app, this would be generated by a backend AI service based on actual data
    await new Promise(resolve => setTimeout(resolve, 1000));
    switch (type) {
      case 'summary':
        return `ملخص الأداء الأسبوعي: شهدت منطقة القاهرة أعلى نسبة إنجاز للزيارات بنسبة 90%، بينما سجلت الجيزة أدنى نسبة امتثال للبلانوجرام بـ 75%. تحتاج الإسكندرية إلى زيادة في معدل الزيارات اليومية.`;
      case 'expansion':
        return `توصيات توسع السوق: استنادًا إلى كثافة الزيارات الحالية وبيانات العملاء، يوصى بالتركيز على مناطق "شبرا الخيمة" و "حلوان" في القاهرة الكبرى. يمكن استهداف 50 عميلًا جديدًا في هذه المناطق خلال الربع القادم.`;
      case 'alerts':
        return `تنبيهات مهمة: تم تسجيل 3 زيارات فائتة في منطقة الجيزة هذا الأسبوع. المشرف "فاطمة علي" لديها مندوب واحد (سارة حسن) بنسبة التزام بالمسار أقل من 80% لهذا اليوم.`;
      default:
        return 'لا توجد رؤى متاحة.';
    }
  },
  // Original line 399: ), was here and removed.

  // Simulate Planogram AI Analysis (still mocked)
  analyzePlanogram: async (base64Image: string): Promise<{ complianceScore: number; feedback: string }> => {
    // In a real app, this would send the image to a vision AI API
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate AI processing time
    const score = Math.floor(Math.random() * 40) + 60; // Score between 60 and 99
    let feedback = '';
    if (score >= 90) {
      feedback = 'امتثال ممتاز للبلانوجرام، ترتيب الرفوف مثالي.';
    } else if (score >= 80) {
      feedback = 'مستوى جيد من الالتزام بالبلانوجرام، مع بعض الفرص للتحسين الطفيف.';
    } else if (score >= 70) {
      feedback = 'امتثال متوسط للبلانوجرام. تم اكتشاف بعض SKUs المفقودة أو الموضوعة بشكل غير صحيح.';
    } else {
      feedback = 'امتثال ضعيف للبلانوجرام. العديد من المنتجات مفقودة أو غير مرتبة بشكل صحيح.';
    }
    return { complianceScore: score, feedback };
  },
  // Original line 417: ), was here and removed.

  // Gemini API Chat Assistant
  generateAIChatResponse: async (prompt: string): Promise<string> => {
    try {
      if (!process.env.API_KEY) {
        throw new Error("API_KEY is not set. Please select an API key.");
      }

      // Create a new instance of GoogleGenAI to ensure latest API key is used
      const currentAi = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await currentAi.models.generateContent({
        model: CHAT_MODEL,
        contents: [{ text: prompt }], // Ensure contents is an array of parts
        config: {
          systemInstruction: 'أنت مساعد ذكي لمدير زيارات شركة كورونا. أجب على الأسئلة بوضوح وإيجاز باللغة العربية. يمكنك تقديم ملخصات أو تحليل بيانات الأداء أو اقتراحات توسع السوق بناءً على البيانات المتوفرة لديك.',
          temperature: 0.7,
          topK: 64,
          topP: 0.95,
        },
      });
      return response.text;
    } catch (error) {
      console.error('Error generating AI chat response:', error);
      // If the error is due to an invalid API key, prompt the user to select one again.
      if ((error as Error).message.includes("Requested entity was not found.")) {
        // This is a placeholder for `window.aistudio.openSelectKey()`.
        // In a real environment, you would call window.aistudio.openSelectKey() here.
        // For now, return a specific error message to the user.
        return "حدث خطأ في مصادقة واجهة برمجة التطبيقات. يرجى التأكد من تحديد مفتاح API صالح.";
      }
      return 'عذرًا، حدث خطأ أثناء معالجة طلبك. يرجى المحاولة مرة أخرى.';
    }
  },
};
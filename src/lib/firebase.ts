/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut as firebaseSignOut, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore, collection, addDoc, updateDoc, doc, onSnapshot, query, orderBy, getDocs, Timestamp, setDoc } from 'firebase/firestore';
import { Question, AppNotification } from '../types';

// Web app's Firebase configuration (typically injected via VITE_ env variables)
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if Firebase is configured
const isFirebaseConfigured = !!(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  firebaseConfig.apiKey !== 'MY_FIREBASE_API_KEY'
);

let app;
let realDb: any = null;
let realAuth: any = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    realDb = getFirestore(app);
    realAuth = getAuth(app);
    console.log("Firebase initialized successfully in production/real mode.");
  } catch (error) {
    console.error("Firebase initialization failed, falling back to simulated mode:", error);
  }
} else {
  console.log("Firebase config not found or incomplete. Operating in high-fidelity LocalStorage simulation mode.");
}

// SIMULATED STORAGE & DATABASE HELPER
const LOCAL_QUESTIONS_KEY = 'mufti_fatwa_questions';
const LOCAL_NOTIFICATIONS_KEY = 'mufti_fatwa_notifications';
const LOCAL_USER_ID_KEY = 'mufti_fatwa_user_id';
const LOCAL_AUTH_KEY = 'mufti_fatwa_auth_user';

// Initial Mock/Seeded Questions for a gorgeous empty state or demo experience
const SEED_QUESTIONS: Question[] = [
  {
    id: 'seed-1',
    askerName: 'عبد الله الحرازي',
    askerPhone: '777123456',
    questionText: 'ما حكم قراءة القرآن من الهاتف المحمول أثناء الصلاة المفروضة لمن لا يحفظ السور الطويلة؟',
    status: 'answered',
    createdAt: new Date(Date.now() - 3 * 3600000 * 24).toISOString(), // 3 days ago
    answeredAt: new Date(Date.now() - 3 * 3600000 * 24 + 3600000).toISOString(),
    dateText: '29 يونيو 2026',
    dayText: 'الإثنين',
    timeText: '09:15 ص',
    replyText: 'يجوز قراءة القرآن الكريم من الهاتف المحمول في الصلاة المفروضة والنوافل عند الحاجة كمن لا يحفظ القرآن أو يريد قراءة سور طويلة، شريطة ألا تؤدي الحركة في تقليب الصفحات والمسك بالهاتف إلى كثرة العبث أو خروج المصلي عن طمأنينة الصلاة وخشوعها، والأولى القراءة مما تحفظ ولو كان قصيراً.',
    replyAudioDuration: 42,
    replyAudio: 'MOCK_AUDIO_DATA'
  },
  {
    id: 'seed-2',
    askerName: 'محمد إسماعيل المطري',
    askerPhone: '733987654',
    questionText: 'أريد معرفة حكم زكاة المال المدخر لبناء منزل شخصي، هل تجب فيه الزكاة إذا دار عليه الحول وبلغ النصاب؟',
    status: 'pending',
    createdAt: new Date(Date.now() - 3000000).toISOString(), // 50 mins ago
    dateText: '2 يوليو 2026',
    dayText: 'الخميس',
    timeText: '07:33 ص',
  }
];

// Helper to get questions
function getLocalQuestions(): Question[] {
  const data = localStorage.getItem(LOCAL_QUESTIONS_KEY);
  if (!data) {
    localStorage.setItem(LOCAL_QUESTIONS_KEY, JSON.stringify(SEED_QUESTIONS));
    return SEED_QUESTIONS;
  }
  try {
    return JSON.parse(data);
  } catch {
    return SEED_QUESTIONS;
  }
}

// Helper to save questions
function saveLocalQuestions(questions: Question[]) {
  localStorage.setItem(LOCAL_QUESTIONS_KEY, JSON.stringify(questions));
  // Emit custom event for realtime updates across tabs/components
  window.dispatchEvent(new CustomEvent('questions-updated', { detail: questions }));
}

// Helper to get notifications
function getLocalNotifications(): AppNotification[] {
  const data = localStorage.getItem(LOCAL_NOTIFICATIONS_KEY);
  return data ? JSON.parse(data) : [];
}

// Helper to save notifications
function saveLocalNotifications(notifications: AppNotification[]) {
  localStorage.setItem(LOCAL_NOTIFICATIONS_KEY, JSON.stringify(notifications));
  window.dispatchEvent(new CustomEvent('notifications-updated', { detail: notifications }));
}

// Subscriptions storage
const questionListeners: Array<(qs: Question[]) => void> = [];
const notificationListeners: Array<(notifs: AppNotification[]) => void> = [];

// Initialize simulated listeners
if (!realDb) {
  window.addEventListener('questions-updated', ((e: CustomEvent) => {
    questionListeners.forEach(listener => listener(e.detail));
  }) as EventListener);

  window.addEventListener('notifications-updated', ((e: CustomEvent) => {
    notificationListeners.forEach(listener => listener(e.detail));
  }) as EventListener);
}

// FORMATTING DATE HELPERS (Arabic Locale)
export function getArabicDateTime() {
  const now = new Date();
  
  const formatterDate = new Intl.DateTimeFormat('ar-YE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  
  const formatterDay = new Intl.DateTimeFormat('ar-YE', {
    weekday: 'long',
  });

  const formatterTime = new Intl.DateTimeFormat('ar-YE', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return {
    dateText: formatterDate.format(now),
    dayText: formatterDay.format(now),
    timeText: formatterTime.format(now),
  };
}

// EXPORTED INTERFACE FUNCTIONS
export const api = {
  isConfigured: () => isFirebaseConfigured,

  // User auth status (Simulated or Real)
  onAuthStateChanged: (callback: (user: { email: string; uid: string } | null) => void) => {
    if (realAuth) {
      return onAuthStateChanged(realAuth, (user) => {
        if (user) {
          callback({ email: user.email || 'mufti@yemen.gov', uid: user.uid });
        } else {
          callback(null);
        }
      });
    } else {
      // Local storage auth listener
      const checkAuth = () => {
        const stored = localStorage.getItem(LOCAL_AUTH_KEY);
        if (stored) {
          callback(JSON.parse(stored));
        } else {
          callback(null);
        }
      };
      
      checkAuth();
      window.addEventListener('storage', checkAuth);
      window.addEventListener('auth-changed', checkAuth);
      return () => {
        window.removeEventListener('storage', checkAuth);
        window.removeEventListener('auth-changed', checkAuth);
      };
    }
  },

  // Mufti login
  signIn: async (usernameInput: string, passwordInput: string) => {
    // If user provided email-like input, we can try Firebase
    if (realAuth && usernameInput.includes('@')) {
      try {
        const result = await signInWithEmailAndPassword(realAuth, usernameInput, passwordInput);
        return { success: true, user: { email: result.user.email, uid: result.user.uid } };
      } catch (error: any) {
        throw new Error(error?.message || "خطأ في تسجيل الدخول عبر Firebase");
      }
    } else {
      // Admin credential check for Yemen Mufti
      const normalizedUser = usernameInput.trim().toLowerCase();
      if ((normalizedUser === 'admin' || normalizedUser === 'mufti' || normalizedUser === 'shams') && passwordInput === '123456') {
        const mockUser = { email: 'shams.sharaf.din@fatwa.ye', uid: 'mufti-admin-id-2026' };
        localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(mockUser));
        window.dispatchEvent(new Event('auth-changed'));
        return { success: true, user: mockUser };
      } else {
        throw new Error("اسم المستخدم أو كلمة المرور غير صحيحة. يرجى إدخال البيانات المعتمدة لفضيلة المفتي.");
      }
    }
  },

  signOut: async () => {
    if (realAuth) {
      await firebaseSignOut(realAuth);
    } else {
      localStorage.removeItem(LOCAL_AUTH_KEY);
      window.dispatchEvent(new Event('auth-changed'));
    }
  },

  // SUBMIT NEW QUESTION
  submitQuestion: async (askerName: string, askerPhone: string, questionText: string, askerEmail?: string): Promise<Question> => {
    const { dateText, dayText, timeText } = getArabicDateTime();
    const newId = realDb ? '' : `q-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const questionData: Omit<Question, 'id'> = {
      askerName: askerName.trim() || 'سائل فاعل خير',
      askerPhone: askerPhone.trim() || undefined,
      askerEmail: askerEmail?.trim() || undefined,
      questionText: questionText.trim(),
      status: 'pending',
      createdAt: new Date().toISOString(),
      dateText,
      dayText,
      timeText
    };

    if (realDb) {
      try {
        const docRef = await addDoc(collection(realDb, 'questions'), {
          ...questionData,
          createdAt: Timestamp.now()
        });
        
        // Also simulate or trigger Mufti notification in Firestore
        await addDoc(collection(realDb, 'notifications'), {
          title: 'سؤال شرعي جديد',
          body: `أرسل ${questionData.askerName} سؤالاً جديداً حول: ${questionData.questionText.slice(0, 40)}...`,
          type: 'mufti_new_question',
          questionId: docRef.id,
          createdAt: Timestamp.now(),
          read: false
        });

        return { id: docRef.id, ...questionData };
      } catch (error) {
        console.error("Firestore submission failed, saving locally:", error);
      }
    }

    // Local Storage fallback
    const questions = getLocalQuestions();
    const createdQuestion: Question = { id: newId, ...questionData };
    questions.unshift(createdQuestion);
    saveLocalQuestions(questions);

    // Create a local notification for Mufti dashboard
    const notifications = getLocalNotifications();
    const newNotification: AppNotification = {
      id: `notif-${Date.now()}`,
      title: 'سؤال شرعي جديد',
      body: `أرسل السائل (${questionData.askerName}) سؤالاً جديداً لمراجعته.`,
      type: 'mufti_new_question',
      questionId: newId,
      createdAt: new Date().toISOString(),
      read: false
    };
    notifications.unshift(newNotification);
    saveLocalNotifications(notifications);

    return createdQuestion;
  },

  // ANSWER A QUESTION (By Mufti)
  submitAnswer: async (questionId: string, replyText?: string, replyAudio?: string, replyAudioDuration?: number): Promise<void> => {
    const answeredAt = new Date().toISOString();
    
    if (realDb) {
      try {
        const questionDocRef = doc(realDb, 'questions', questionId);
        await updateDoc(questionDocRef, {
          replyText: replyText?.trim() || null,
          replyAudio: replyAudio || null,
          replyAudioDuration: replyAudioDuration || null,
          status: 'answered',
          answeredAt: Timestamp.now()
        });

        // Add notification for user
        await addDoc(collection(realDb, 'notifications'), {
          title: 'تمت الإجابة على سؤالك',
          body: `أجاب فضيلة مفتي الديار اليمنية شمس الدين شرف الدين على سؤالك الشرعي. اضغط هنا للاطلاع.`,
          type: 'user_reply',
          questionId: questionId,
          createdAt: Timestamp.now(),
          read: false
        });
        return;
      } catch (error) {
        console.error("Firestore update failed, falling back to local storage:", error);
      }
    }

    // Local storage fallback
    const questions = getLocalQuestions();
    const index = questions.findIndex(q => q.id === questionId);
    if (index !== -1) {
      questions[index] = {
        ...questions[index],
        status: 'answered',
        replyText: replyText?.trim(),
        replyAudio: replyAudio,
        replyAudioDuration: replyAudioDuration,
        answeredAt: answeredAt
      };
      saveLocalQuestions(questions);

      // Add local user notification
      const notifications = getLocalNotifications();
      const newNotification: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'تمت الإجابة على سؤالك الشرعي',
        body: 'صدرت الفتوى الشرعية الرسمية من فضيلة السيد العلامة شمس الدين شرف الدين رداً على سؤالك.',
        type: 'user_reply',
        questionId: questionId,
        createdAt: answeredAt,
        read: false
      };
      notifications.unshift(newNotification);
      saveLocalNotifications(notifications);
    }
  },

  // EDIT ANSWER (By Mufti)
  editAnswer: async (questionId: string, newReplyText?: string, newReplyAudio?: string, replyAudioDuration?: number): Promise<void> => {
    if (realDb) {
      try {
        const questionDocRef = doc(realDb, 'questions', questionId);
        await updateDoc(questionDocRef, {
          replyText: newReplyText?.trim() || null,
          replyAudio: newReplyAudio || null,
          replyAudioDuration: replyAudioDuration || null
        });
        return;
      } catch (error) {
        console.error("Firestore update failed:", error);
      }
    }

    const questions = getLocalQuestions();
    const index = questions.findIndex(q => q.id === questionId);
    if (index !== -1) {
      questions[index] = {
        ...questions[index],
        replyText: newReplyText?.trim(),
        replyAudio: newReplyAudio || questions[index].replyAudio,
        replyAudioDuration: replyAudioDuration !== undefined ? replyAudioDuration : questions[index].replyAudioDuration
      };
      saveLocalQuestions(questions);
    }
  },

  // DELETE ANSWER (By Mufti, reverts to pending or clears reply)
  deleteAnswer: async (questionId: string): Promise<void> => {
    if (realDb) {
      try {
        const questionDocRef = doc(realDb, 'questions', questionId);
        await updateDoc(questionDocRef, {
          replyText: null,
          replyAudio: null,
          replyAudioDuration: null,
          status: 'pending',
          answeredAt: null
        });
        return;
      } catch (error) {
        console.error("Firestore update failed:", error);
      }
    }

    const questions = getLocalQuestions();
    const index = questions.findIndex(q => q.id === questionId);
    if (index !== -1) {
      questions[index] = {
        ...questions[index],
        status: 'pending',
        replyText: undefined,
        replyAudio: undefined,
        replyAudioDuration: undefined,
        answeredAt: undefined
      };
      saveLocalQuestions(questions);
    }
  },

  // REALTIME SUBSCRIPTION FOR QUESTIONS
  subscribeQuestions: (callback: (qs: Question[]) => void) => {
    if (realDb) {
      const q = query(collection(realDb, 'questions'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const qs: Question[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          qs.push({
            id: doc.id,
            askerName: data.askerName,
            askerPhone: data.askerPhone,
            askerEmail: data.askerEmail,
            questionText: data.questionText,
            replyText: data.replyText,
            replyAudio: data.replyAudio,
            replyAudioDuration: data.replyAudioDuration,
            status: data.status,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
            answeredAt: data.answeredAt instanceof Timestamp ? data.answeredAt.toDate().toISOString() : data.answeredAt,
            dateText: data.dateText,
            dayText: data.dayText,
            timeText: data.timeText
          });
        });
        callback(qs);
      }, (error) => {
        console.error("Firestore listen failed, using LocalStorage listeners:", error);
        callback(getLocalQuestions());
      });
    } else {
      // Local storage subscription
      callback(getLocalQuestions());
      const handler = (e: any) => {
        callback(e.detail);
      };
      window.addEventListener('questions-updated', handler);
      return () => {
        window.removeEventListener('questions-updated', handler);
      };
    }
  },

  // REALTIME SUBSCRIPTION FOR NOTIFICATIONS
  subscribeNotifications: (callback: (notifs: AppNotification[]) => void) => {
    if (realDb) {
      const q = query(collection(realDb, 'notifications'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const notifs: AppNotification[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          notifs.push({
            id: doc.id,
            title: data.title,
            body: data.body,
            type: data.type,
            questionId: data.questionId,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
            read: data.read
          });
        });
        callback(notifs);
      }, (error) => {
        callback(getLocalNotifications());
      });
    } else {
      callback(getLocalNotifications());
      const handler = (e: any) => {
        callback(e.detail);
      };
      window.addEventListener('notifications-updated', handler);
      return () => {
        window.removeEventListener('notifications-updated', handler);
      };
    }
  },

  // MARK NOTIFICATIONS AS READ
  markNotificationAsRead: async (notifId: string): Promise<void> => {
    if (realDb) {
      try {
        const notifDocRef = doc(realDb, 'notifications', notifId);
        await updateDoc(notifDocRef, { read: true });
        return;
      } catch (error) {
        console.error("Firestore mark notification read failed:", error);
      }
    }

    const notifs = getLocalNotifications();
    const index = notifs.findIndex(n => n.id === notifId);
    if (index !== -1) {
      notifs[index].read = true;
      saveLocalNotifications(notifs);
    }
  }
};

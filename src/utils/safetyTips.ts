// src/utils/safetyTips.ts
// Local safety tips for offline use (AidConnect)

export interface SafetyTipCategory {
  title: string;
  description: string;
  tips: string[];
}

const safetyTips: Record<string, SafetyTipCategory> = {
  flood: {
    title: "Flood Safety Tips",
    description: "Stay safe during floods by following these essential tips.",
    tips: [
      "Move to higher ground immediately.",
      "Avoid walking or driving through flood waters.",
      "Disconnect electrical appliances if safe to do so.",
      "Listen to emergency broadcasts for updates.",
      "Keep an emergency kit ready with food, water, and medications.",
      "Do not return home until authorities declare it safe.",
      "Avoid contact with flood water as it may be contaminated.",
      "Secure important documents in waterproof containers.",
      "Keep children and pets away from flood areas.",
      "Report downed power lines to authorities.",
      "Use flashlights instead of candles to prevent fires.",
      "Boil drinking water until it is confirmed safe.",
    ],
  },

  fire: {
    title: "Fire Safety Tips",
    description:
      "Protect yourself and your family during fires with these safety measures.",
    tips: [
      "Have an evacuation plan and know your exits.",
      "Keep flammable materials away from heat sources.",
      "Install and check smoke alarms regularly.",
      "If trapped, stay low to avoid smoke inhalation.",
      "Stop, drop, and roll if your clothes catch fire.",
      "Call emergency services as soon as possible.",
      "Do not use elevators during a fire.",
      "Close doors behind you to slow the spread of fire.",
      "Test fire extinguishers and know how to use them.",
      "Crawl under smoke to reach safety.",
      "Cover your nose and mouth with a cloth if possible.",
      "Once outside, do not re-enter the building.",
    ],
  },

  earthquake: {
    title: "Earthquake Safety Tips",
    description: "Be prepared and stay safe during earthquakes.",
    tips: [
      "Drop, cover, and hold on during shaking.",
      "Stay away from windows and heavy objects.",
      "If outdoors, move to an open area away from buildings.",
      "Keep an emergency kit accessible.",
      "Check for injuries and hazards after shaking stops.",
      "Be prepared for aftershocks.",
      "Do not run outside during shaking.",
      "If in bed, stay there and protect your head.",
      "Turn off gas if you smell a leak.",
      "Avoid damaged buildings after an earthquake.",
      "Use text messages instead of phone calls.",
      "Follow official emergency instructions.",
    ],
  },
};

export default safetyTips;

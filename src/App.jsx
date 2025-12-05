import React, { useState } from "react";
import "./App.css";

export default function HydrationHabitBuilder() {
  const [inputs, setInputs] = useState({
    weight: "",
    wakingTime: "",
    bedtime: "",
    activityLevel: "low",
    forgetfulness: "sometimes",
    avgWater: "",
  });

  const [result, setResult] = useState(null);

  const inputBase =
    "w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 text-sm";

  const handleChange = (field, value) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
  };

  const calculate = () => {
    const weight = Number(inputs.weight);
    const avgWater = Number(inputs.avgWater);

    if (!weight || weight < 30) {
      return alert("Enter a valid weight (min 30 kg).");
    }

    if (!inputs.wakingTime || !inputs.bedtime) {
      return alert("Enter waking and bedtime.");
    }

    // Hydration baseline: 30–35 ml per kg
    const recommended = Math.round(weight * 32);

    // Adjust for activity
    let adjusted = recommended;
    if (inputs.activityLevel === "moderate") adjusted += 300;
    if (inputs.activityLevel === "high") adjusted += 600;

    // Identify habit gaps
    const gaps = detectGaps(inputs, adjusted, avgWater);

    // Build schedule
    const schedule = buildSchedule(inputs.wakingTime, inputs.bedtime, adjusted);

    // Build tips
    const tips = buildTips(inputs, gaps);

    setResult({
      recommended: adjusted,
      schedule,
      gaps,
      tips,
    });
  };

  const detectGaps = (i, adjusted, current) => {
    const gaps = [];

    if (current < adjusted * 0.6)
      gaps.push("Your current water intake is below 60% of your estimated needs.");

    if (i.forgetfulness === "often")
      gaps.push("You frequently forget to drink, so automated reminders may help.");

    if (i.activityLevel === "high")
      gaps.push("High activity increases sweat loss—ensure intake before and after workouts.");

    return gaps.length ? gaps : ["Your hydration habits are generally good—just refine timing."];
  };

  const buildSchedule = (wake, bed, total) => {
    // Convert times to hours
    const wakeHour = Number(wake.split(":")[0]);
    const bedHour = Number(bed.split(":")[0]);
    const hours = bedHour > wakeHour ? bedHour - wakeHour : 16; // fallback

    const intervals = Math.max(4, Math.round(hours / 3)); // 3-hour blocks
    const perInterval = Math.round(total / intervals);

    const schedule = [];
    for (let i = 0; i < intervals; i++) {
      const hour = wakeHour + i * 3;
      const formattedHour =
        hour <= 12 ? `${hour} AM` : `${hour - 12} PM`;
      schedule.push({
        time: formattedHour,
        amount: perInterval,
      });
    }

    return schedule;
  };

  const buildTips = (i, gaps) => {
    const tips = [];

    if (gaps.some((g) => g.includes("60%")))
      tips.push("Start your day with 250–300 ml of water within 15 minutes of waking.");

    if (i.forgetfulness !== "never")
      tips.push("Place a water bottle in visible spots (desk, kitchen, car).");

    if (i.activityLevel === "high")
      tips.push("Add 300–600 ml around workouts to replace sweat loss.");

    tips.push("Use a measured bottle so you always know how much you’ve had.");

    tips.push("Aim to finish most water earlier in the day, not before bedtime.");

    return tips;
  };

  const badgeClass = "px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700";

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center py-10 px-4">
      <div className="w-full max-w-md bg-white shadow-md rounded-xl p-6">
        <h2 className="text-xl font-semibold text-center mb-2">
          Hydration Habit Builder
        </h2>
        <p className="text-gray-500 text-xs text-center mb-5">
          Create a daily hydration schedule and identify your hydration weakness patterns.
        </p>

        {/* Inputs */}
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Weight (kg)</label>
            <input
              type="number"
              className={inputBase}
              placeholder="e.g. 70"
              value={inputs.weight}
              onChange={(e) => handleChange("weight", e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Wake-up Time</label>
            <input
              type="time"
              className={inputBase}
              value={inputs.wakingTime}
              onChange={(e) => handleChange("wakingTime", e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Bedtime</label>
            <input
              type="time"
              className={inputBase}
              value={inputs.bedtime}
              onChange={(e) => handleChange("bedtime", e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Activity Level</label>
            <select
              className={inputBase}
              value={inputs.activityLevel}
              onChange={(e) => handleChange("activityLevel", e.target.value)}
            >
              <option value="low">Low (mostly sedentary)</option>
              <option value="moderate">Moderate (regular walking or gym)</option>
              <option value="high">High (intense workouts or physical job)</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">How often do you forget to drink?</label>
            <select
              className={inputBase}
              value={inputs.forgetfulness}
              onChange={(e) => handleChange("forgetfulness", e.target.value)}
            >
              <option value="never">Never</option>
              <option value="sometimes">Sometimes</option>
              <option value="often">Often</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium">Current Avg Water Intake (ml)</label>
            <input
              type="number"
              className={inputBase}
              placeholder="e.g. 1500"
              value={inputs.avgWater}
              onChange={(e) => handleChange("avgWater", e.target.value)}
            />
          </div>

          <button
            onClick={calculate}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-sm transition"
          >
            Build My Hydration Plan
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="bg-gray-50 p-4 rounded-lg shadow-inner mt-6">
            <h3 className="text-lg font-medium mb-2">Daily Hydration Summary</h3>

            <p className="text-sm text-gray-700 mb-2">
              Recommended daily water:{" "}
              <span className="font-semibold">{result.recommended} ml</span>
            </p>

            <div className="mb-3">
              <p className="text-xs uppercase tracking-wide text-gray-400 mb-1">
                Habit Gaps
              </p>
              <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                {result.gaps.map((gap, idx) => (
                  <li key={idx}>{gap}</li>
                ))}
              </ul>
            </div>

            <h4 className="text-sm font-semibold mb-1">Suggested Drinking Schedule</h4>
            <ul className="list-inside text-sm text-gray-700 space-y-1">
              {result.schedule.map((slot, idx) => (
                <li key={idx}>
                  <span className={badgeClass}>{slot.time}</span> –{" "}
                  {slot.amount} ml
                </li>
              ))}
            </ul>

            <h4 className="text-sm font-semibold mt-3 mb-1">
              Actionable Tips
            </h4>
            <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
              {result.tips.map((t, idx) => (
                <li key={idx}>{t}</li>
              ))}
            </ul>

            <p className="text-[11px] text-gray-400 mt-3">
              This tool helps build hydration habits—not a medical assessment.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

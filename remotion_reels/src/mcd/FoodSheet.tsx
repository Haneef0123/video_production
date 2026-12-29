import React from "react";
import { AbsoluteFill } from "remotion";
import { BURGERS, Burger, Coffee, Drink, Fries, McFlurry, Nuggets, Pie, SoftServe, Wrap } from "./Food";

// QA only: every food drawing on one page.
export const FoodSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#FFF8EC", flexDirection: "row", flexWrap: "wrap", padding: 40, gap: 30 }}>
    {Object.entries(BURGERS).map(([k, v]) => <Burger key={k} id={k} size={300} {...v} />)}
    <Fries size={300} /><Nuggets size={300} /><McFlurry size={300} /><SoftServe size={300} />
    <Drink size={300} /><Wrap size={300} /><Coffee size={300} /><Pie size={300} />
  </AbsoluteFill>
);

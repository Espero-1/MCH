'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, Hammer, FlaskConical, Wand2, ArrowRightLeft, Sparkles } from 'lucide-react';
import { PageHeader } from '@/components/layout/page-header';
import { MaterialCalculator } from '@/components/survival/material-calculator';
import { CraftingPlanner } from '@/components/survival/crafting-planner';
import { PotionGuide } from '@/components/survival/potion-guide';
import { EnchantmentPlanner } from '@/components/survival/enchantment-planner';
import { CoordinateConverter } from '@/components/survival/coordinate-converter';
import { XpCalculator } from '@/components/survival/xp-calculator';

export function SurvivalStudio() {
  const [tab, setTab] = useState('materials');

  return (
    <div>
      <PageHeader
        title="Survival Studio"
        subtitle="Practical survival toolkit: material planning, crafting math, brewing, enchanting and travel — all computed locally, no fake results."
      />
      <div className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <Tabs value={tab} onValueChange={setTab}>
          <div className="overflow-x-auto pb-1">
            <TabsList>
              <TabsTrigger value="materials" className="gap-1.5">
                <Calculator className="h-4 w-4" /> Materials
              </TabsTrigger>
              <TabsTrigger value="crafting" className="gap-1.5">
                <Hammer className="h-4 w-4" /> Crafting
              </TabsTrigger>
              <TabsTrigger value="brewing" className="gap-1.5">
                <FlaskConical className="h-4 w-4" /> Brewing
              </TabsTrigger>
              <TabsTrigger value="enchanting" className="gap-1.5">
                <Wand2 className="h-4 w-4" /> Enchanting
              </TabsTrigger>
              <TabsTrigger value="coords" className="gap-1.5">
                <ArrowRightLeft className="h-4 w-4" /> Coordinates
              </TabsTrigger>
              <TabsTrigger value="xp" className="gap-1.5">
                <Sparkles className="h-4 w-4" /> XP
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="materials" className="mt-6">
            <MaterialCalculator />
          </TabsContent>
          <TabsContent value="crafting" className="mt-6">
            <CraftingPlanner />
          </TabsContent>
          <TabsContent value="brewing" className="mt-6">
            <PotionGuide />
          </TabsContent>
          <TabsContent value="enchanting" className="mt-6">
            <EnchantmentPlanner />
          </TabsContent>
          <TabsContent value="coords" className="mt-6">
            <div className="max-w-2xl">
              <CoordinateConverter />
            </div>
          </TabsContent>
          <TabsContent value="xp" className="mt-6">
            <div className="max-w-2xl">
              <XpCalculator />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

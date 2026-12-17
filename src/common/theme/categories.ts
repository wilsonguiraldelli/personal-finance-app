// Ícone e cor de cada categoria (as regras ficam em categoryTones.ts).
import {
  ArrowLeftRight,
  BookOpen,
  Car,
  Dumbbell,
  Fuel,
  Gamepad2,
  HeartPulse,
  House,
  type LucideIcon,
  Monitor,
  PawPrint,
  Plane,
  Play,
  Receipt,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Tag,
  Utensils,
} from 'lucide-react-native';

import { type CategoryKind, categoryTone } from './categoryTones';

export { donutColors } from './categoryTones';

const ICONS: Record<CategoryKind, LucideIcon> = {
  groceries: ShoppingCart,
  fuel: Fuel,
  food: Utensils,
  transport: Car,
  digital: Play,
  phone: Smartphone,
  health: HeartPulse,
  fitness: Dumbbell,
  travel: Plane,
  home: House,
  education: BookOpen,
  leisure: Gamepad2,
  clothing: Shirt,
  electronics: Monitor,
  pets: PawPrint,
  transfer: ArrowLeftRight,
  fees: Receipt,
  shopping: ShoppingBag,
  other: Tag,
};

export type CategoryLook = { Icon: LucideIcon; color: string };

export function categoryLook(name: string): CategoryLook {
  const { kind, color } = categoryTone(name);
  return { Icon: ICONS[kind], color };
}

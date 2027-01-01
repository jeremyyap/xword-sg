import { useEffect, useRef } from "react";
import Keyboard, { type KeyboardReactInterface } from "react-simple-keyboard";
import "react-simple-keyboard/build/css/index.css";

const LAYOUT = {
  default: ["Q W E R T Y U I O P", "A S D F G H J K L", "Z X C V B N M {bksp}"],
};

type Props = { onKeyPress: (button: string) => void };

export default function TouchKeyboard({ onKeyPress }: Props) {
  const keyboard = useRef<KeyboardReactInterface | null>(null);

  // The last letter of a solve removes the keyboard with the key still down.
  // The library then misses the release and repeats the key forever, so
  // release it here.
  useEffect(() => () => keyboard.current?.setMouseHold(false), []);

  return (
    <Keyboard
      keyboardRef={(instance: KeyboardReactInterface) => {
        keyboard.current = instance;
      }}
      layout={LAYOUT}
      onKeyPress={onKeyPress}
    />
  );
}

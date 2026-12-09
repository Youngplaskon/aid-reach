import { useState } from "react";

export const useAnimatedButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleClick = async (
    action: () => Promise<void> | void,
    successDuration: number = 2000
  ) => {
    setIsLoading(true);
    setIsSuccess(false);

    try {
      await action();
      setIsLoading(false);
      setIsSuccess(true);

      // Reset success state after duration
      setTimeout(() => {
        setIsSuccess(false);
      }, successDuration);
    } catch (error) {
      setIsLoading(false);
      setIsSuccess(false);
      console.error("Action failed:", error);
    }
  };

  const reset = () => {
    setIsLoading(false);
    setIsSuccess(false);
  };

  return {
    isLoading,
    isSuccess,
    handleClick,
    reset,
  };
};
import { App } from 'antd'
import type { ArgsProps as MessageArgsProps } from 'antd/es/message'
import type { ArgsProps as NotificationArgsProps } from 'antd/es/notification/interface'
import type { ModalFuncProps } from 'antd/es/modal/interface'
import { useMemo, type ReactNode } from 'react'

type FeedbackChannel = 'message' | 'notification'

type FeedbackOptions = {
  channel?: FeedbackChannel
  description?: ReactNode
  duration?: number
  placement?: 'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight'
}

const DEFAULT_CHANNEL: FeedbackChannel = 'message'

export const useUiFeedback = () => {
  const { modal, message, notification } = App.useApp()

  return useMemo(() => {
    const push = (
      type: 'success' | 'error' | 'warning' | 'info',
      content: ReactNode,
      options?: FeedbackOptions
    ) => {
      const channel = options?.channel ?? DEFAULT_CHANNEL

      if (channel === 'notification' || options?.description != null) {
        const config: NotificationArgsProps = {
          message: content,
          description: options?.description,
          duration: options?.duration,
          placement: options?.placement ?? 'bottomRight',
        }
        notification[type](config)
        return
      }

      const config: MessageArgsProps = {
        content,
        duration: options?.duration,
      }
      message[type](config)
    }

    return {
      confirm: (config: ModalFuncProps) => modal.confirm(config),
      success: (content: ReactNode, options?: FeedbackOptions) => push('success', content, options),
      error: (content: ReactNode, options?: FeedbackOptions) => push('error', content, options),
      warning: (content: ReactNode, options?: FeedbackOptions) => push('warning', content, options),
      info: (content: ReactNode, options?: FeedbackOptions) => push('info', content, options),
    }
  }, [message, modal, notification])
}

import StorageSimple from '@src/templates/StorageSimple'

import { storageKeys } from '@src/constants/storage.constants'
import { buildDetailedConfig, updateConfigValueIn } from '@src/helpers/config.helpers'

export class StorageConfig extends StorageSimple {
  constructor(storageService, props) {
    super(storageService, props)

    this.details = buildDetailedConfig(props.storageValue.value)

    this.handleInitRef = this.handleInit.bind(this)
    this.handleThemesChangesRef = this.handleThemesChanges.bind(this)

    this.$storageService.addEventListener('init', this.handleInitRef)
  }

  get $value() {
    return {
      values: this.$latest().value,
      change: this.change.bind(this),
      reset: this.reset.bind(this),
      details: this.details
    }
  }

  $interceptUpdate(newStorageValue) {
    this.details = buildDetailedConfig(newStorageValue.value)
    return newStorageValue
  }

  handleInit() {
    this.$storageService.removeEventListener('init', this.handleInitRef)
    this.$storageService.addEventListener(storageKeys.THEMES, this.handleThemesChangesRef)
  }
  handleThemesChanges() {
    this.$storageService.dispatchEvent(storageKeys.CONFIG, this.$storageService)
  }

  change(inputId, newValue) {
    const newConfig = updateConfigValueIn(this.$latest().value, inputId, newValue)

    this.$storageService.set(storageKeys.CONFIG, newConfig)
    this.$storageService.dispatchEvent(`${storageKeys.CONFIG}_${inputId}`, this.$storageService)
  }

  reset() {
    this.$storageService.set(storageKeys.CONFIG, [])
  }
}

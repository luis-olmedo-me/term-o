import StorageSimple from '@src/templates/StorageSimple'

import { storageKeys } from '@src/constants/storage.constants'

export class StorageConfig extends StorageSimple {
  constructor(storageService, props) {
    super(storageService, props)

    this.handleInitRef = this.handleInit.bind(this)
    this.handleThemesChangesRef = this.handleThemesChanges.bind(this)

    this.$storageService.addEventListener('init', this.handleInitRef)
  }

  get $value() {
    return {
      values: this.$latest().value
    }
  }

  handleInit() {
    this.$storageService.removeEventListener('init', this.handleInitRef)
    this.$storageService.addEventListener(storageKeys.THEMES, this.handleThemesChangesRef)
  }
  handleThemesChanges() {
    this.$storageService.dispatchEvent(storageKeys.CONFIG, this.$storageService)
  }
}

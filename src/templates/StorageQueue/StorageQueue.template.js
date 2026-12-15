import StorageSimple from '@src/templates/StorageSimple'

export class StorageQueue extends StorageSimple {
  get $value() {
    return {
      managed: this.$latest().value
    }
  }
}

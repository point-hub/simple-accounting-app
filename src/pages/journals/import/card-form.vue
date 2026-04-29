<script setup lang="ts">
import type { IForm, IFormError } from './form';

const data = defineModel<IForm>('data', {
  default: () => ({
    file: null,
  }),
});

const errors = defineModel<IFormError>('errors', {
  default: () => ({
    file: [],
  }),
});

const isSaving = defineModel<boolean>('is-saving', { default: false });

const handleFileChange = (file: File | null) => {
  if (!file) return;

  // optional: validate file type
  if (!file.name.endsWith('.csv')) {
    errors.value.file = ['File must be CSV'];
    return;
  }

  errors.value.file = [];
  data.value.file = file;
};

const onFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0] ?? null;

  handleFileChange(file);
};

const onDrop = (e: DragEvent) => {
  e.preventDefault();
  const file = e.dataTransfer?.files?.[0] ?? null;

  handleFileChange(file);
};

const onDragOver = (e: DragEvent) => {
  e.preventDefault();
};
</script>

<template>
  <base-card title="Import Journals">
    <base-timeline>
      <base-timeline-content>
        <template #point>
          <div class="flex items-center justify-center h-12 w-12 rounded-full bg-blue-500 text-white">
            1
          </div>
        </template>
        <template #content>
          <div>
            <h4 class="text-base font-bold">Step 1 - Prepare your data</h4>
          </div>
          <p class="-mt-4">
            First, create or download the Excel file and fill in your data based on the following columns:
            <base-table>
              <thead>
                <tr>
                  <th>Column</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>date</td>
                  <td>The recorded transaction date in this format "YEAR<b>-</b>MONTH<b>-</b>DATE HOUR<b>:</b>MINUTE<b>:</b>SECOND". e.g. <span class="font-semibold">2026-01-01 12:00:00</span></td>
                </tr>
                <tr>
                  <td>form_number</td>
                  <td>The transaction identity. e.g. <span class="font-semibold">INVOICE/202601/0001</span></td>
                </tr>
                <tr>
                  <td>coa_number</td>
                  <td>The chart of account number. e.g. <span class="font-semibold">10101</span></td>
                </tr>
                <tr>
                  <td>coa_name</td>
                  <td>The chart of account name. e.g. <span class="font-semibold">Cash</span></td>
                </tr>
                <tr>
                  <td>subledger</td>
                  <td>The subledger references of the transaction. e.g. <span class="font-semibold">Supplier Name</span> for Account Payable, <span class="font-semibold">Customer Name</span> for Account Receivable</td>
                </tr>
                <tr>
                  <td>description</td>
                  <td>The description about the transaction.</td>
                </tr>
                <tr>
                  <td>debit</td>
                  <td>The debit amount of the transaction.</td>
                </tr>
                <tr>
                  <td>credit</td>
                  <td>The credit amount of the transaction.</td>
                </tr>
              </tbody>
            </base-table>
          </p>
          <a href="/templates/import-template-journal.csv">
            <base-button color="info">
              Download Template
            </base-button>
          </a>
        </template>
      </base-timeline-content>
      <base-timeline-content>
        <template #point>
          <div class="flex items-center justify-center h-12 w-12 rounded-full bg-blue-500 text-white">
            2
          </div>
        </template>
        <template #content>
          <div>
            <h4 class="text-base font-bold">Step 2 - Save the data</h4>
          </div>
          <p class="-mt-4">The following is an example of the completed file. Your file should look like this. Then save the file in <b>.csv</b> format.</p>
          <iframe style="width:100%;height:300px" src="https://docs.google.com/spreadsheets/d/e/2PACX-1vSYiOXZuNGzb4GGPGk5dYaRDLIU8rx57fVBTZAbn1vw9QQM7EcRL5ql85m2A8fI3r0kgLTD25fOdFne/pubhtml?gid=0&amp;single=true&amp;widget=true&amp;headers=false" />
        </template>
      </base-timeline-content>
      <base-timeline-content>
        <template #point>
          <div class="flex items-center justify-center h-12 w-12 rounded-full bg-blue-500 text-white">
            3
          </div>
        </template>
        <template #content>
          <div>
            <h4 class="text-base font-bold">Step 3 - Upload the file</h4>
          </div>
          <p class="-mt-4">Upload the saved file using the upload form below.</p>
          <base-file-upload @change="onFileChange" accept="text/csv">
            <template v-slot="{ fileRef }">
              <div
                @click="fileRef.click()"
                @drop="onDrop"
                @dragover="onDragOver"
                :class="{ 'disabled': isSaving }"
                class="w-full h-64 flex flex-col gap-2 items-center justify-center border-2 border-dashed border-gray-300 p-10 text-center cursor-pointer hover:bg-gray-50 transition"
              >
                <base-icon icon="i-fa7-light:file-csv" class="w-20 h-20" />
                <p class="text-blue-500 text-xl font-bold">Import Journals</p>
                <p class="text-gray-500 text-sm mb-2">Drag and drop files here, or click to upload.</p>
                <p v-if="data?.file?.name">
                  <b>File:</b> {{ data?.file.name }}
                </p>
              </div>
            </template>
          </base-file-upload>
        </template>
      </base-timeline-content>
    </base-timeline>
  </base-card>
</template>

<style scoped lang="postcss"></style>

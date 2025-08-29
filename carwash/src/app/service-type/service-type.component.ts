import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

@Component({
    selector: 'app-service-type',
    templateUrl: './service-type.component.html',
    styleUrls: ['./service-type.component.css']
})
export class ServiceTypeComponent implements OnInit {
    serviceTypes: any[] = [];
    serviceTypeForm: any = { name: '', price: null, size: '' };
    isModalOpen = false;
    isEditMode = false;

    constructor(private http: HttpClient) { }

    ngOnInit(): void {
        this.loadServiceTypes();
    }

    loadServiceTypes(): void {
        this.http.get<any[]>('http://localhost:3000/api/servicetypes').subscribe(data => {
            this.serviceTypes = data;
        });
    }

    openAddEditModal(serviceType?: any): void {
        this.isEditMode = !!serviceType;
        this.serviceTypeForm = serviceType ? { ...serviceType } : { name: '', price: null, size: '' };
        this.isModalOpen = true;
    }

    closeModal(): void {
        this.isModalOpen = false;
        this.serviceTypeForm = { name: '', price: null, size: '' };
    }

    onSubmit(): void {
        // Check for duplicates in name and size
        const serviceIdToIgnore = this.isEditMode ? this.serviceTypeForm.serviceid : null;
        if (this.isDuplicateServiceType(this.serviceTypeForm, serviceIdToIgnore)) {
            Swal.fire('Error!', 'Service type with the same Name and Size already exists.', 'error');
            return;
        }

        if (this.isEditMode) {
            this.http.put(`http://localhost:3000/api/servicetypes/${this.serviceTypeForm.serviceid}`, this.serviceTypeForm)
                .subscribe(() => {
                    Swal.fire('Success!', 'Service type updated successfully.', 'success');
                    this.loadServiceTypes();
                    this.closeModal();
                }, () => {
                    Swal.fire('Error!', 'Failed to update service type.', 'error');
                });
        } else {
            this.http.post('http://localhost:3000/api/servicetypes', this.serviceTypeForm)
                .subscribe(() => {
                    Swal.fire('Success!', 'Service type created successfully.', 'success');
                    this.loadServiceTypes();
                    this.closeModal();
                }, () => {
                    Swal.fire('Error!', 'Failed to create service type.', 'error');
                });
        }
    }

    isDuplicateServiceType(newServiceType: any, serviceIdToIgnore: number | null): boolean {
        return this.serviceTypes.some(serviceType =>
            serviceType.name === newServiceType.name &&
            serviceType.size === newServiceType.size &&
            serviceType.serviceid !== serviceIdToIgnore // Ignore the current service type being edited
        );
    }

    confirmDelete(serviceId: number): void {
        Swal.fire({
            title: 'Are you sure?',
            text: 'You will not be able to recover this service type!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                this.http.delete(`http://localhost:3000/api/servicetypes/${serviceId}`).subscribe(() => {
                    Swal.fire('Deleted!', 'Your service type has been deleted.', 'success');
                    this.loadServiceTypes();
                }, () => {
                    Swal.fire('Error!', 'Failed to delete service type.', 'error');
                });
            }
        });
    }
}

import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';

import { Product } from './models/product.model';
import { ProductService } from './services/product';
import { ProductFormDialog } from './components/product-form-dialog/product-form-dialog';
import { ConfirmDialog } from './components/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CurrencyPipe,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatSnackBarModule,
    MatToolbarModule,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private productService = inject(ProductService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  displayedColumns: string[] = ['id', 'name', 'category', 'description', 'price', 'actions'];
  dataSource = new MatTableDataSource<Product>([]);

  searchTerm = '';
  filterType: 'name' | 'category' = 'name';

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    const filters = this.searchTerm.trim()
      ? { [this.filterType]: this.searchTerm.trim() }
      : undefined;

    this.productService.getProducts(filters).subscribe({
      next: (products) => {
        this.dataSource.data = products;
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      error: () => {
        this.showMessage('Erro ao carregar produtos. Verifique se o json-server está rodando.', true);
      },
    });
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.loadProducts();
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(ProductFormDialog, {
      width: '450px',
      data: null,
    });

    dialogRef.afterClosed().subscribe((result: Product | undefined) => {
      if (result) {
        this.productService.createProduct(result).subscribe({
          next: () => {
            this.showMessage('Produto cadastrado com sucesso!');
            this.loadProducts();
          },
          error: () => this.showMessage('Erro ao cadastrar produto.', true),
        });
      }
    });
  }

  openEditDialog(product: Product): void {
    const dialogRef = this.dialog.open(ProductFormDialog, {
      width: '450px',
      data: product,
    });

    dialogRef.afterClosed().subscribe((result: Product | undefined) => {
      if (result && product.id) {
        this.productService.updateProduct(product.id, { ...result, id: product.id }).subscribe({
          next: () => {
            this.showMessage('Produto atualizado com sucesso!');
            this.loadProducts();
          },
          error: () => this.showMessage('Erro ao atualizar produto.', true),
        });
      }
    });
  }

  openDeleteDialog(product: Product): void {
    const dialogRef = this.dialog.open(ConfirmDialog, {
      width: '380px',
      data: { productName: product.name },
    });

    dialogRef.afterClosed().subscribe((confirmed: boolean) => {
      if (confirmed && product.id) {
        this.productService.deleteProduct(product.id).subscribe({
          next: () => {
            this.showMessage('Produto removido com sucesso!');
            this.loadProducts();
          },
          error: () => this.showMessage('Erro ao remover produto.', true),
        });
      }
    });
  }

  private showMessage(message: string, isError = false): void {
    this.snackBar.open(message, 'Fechar', {
      duration: 3500,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: isError ? ['error-snackbar'] : ['success-snackbar'],
    });
  }
}
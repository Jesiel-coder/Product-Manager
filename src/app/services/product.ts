import { Service, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, of, switchMap } from 'rxjs';
import { Product } from '../models/product.model';

@Service()
export class ProductService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/products';

  getProducts(filters?: { name?: string; category?: string }): Observable<Product[]> {
    let params = new HttpParams();

    if (filters?.name) {
      params = params.set('name', filters.name);
    }
    if (filters?.category) {
      params = params.set('category', filters.category);
    }

    return this.http.get<Product[]>(this.apiUrl, { params }).pipe(
      switchMap((exactResults) => {
        if (!filters || exactResults.length > 0) {
          return of(exactResults);
        }
        return this.http.get<Product[]>(this.apiUrl).pipe(
          map((allProducts) =>
            allProducts.filter((item) => {
              if (filters.name) {
                return item.name.toLowerCase().includes(filters.name.toLowerCase());
              }
              if (filters.category) {
                return item.category.toLowerCase().includes(filters.category.toLowerCase());
              }
              return true;
            })
          )
        );
      })
    );
  }

  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product);
  }

  updateProduct(id: string, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }

  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}